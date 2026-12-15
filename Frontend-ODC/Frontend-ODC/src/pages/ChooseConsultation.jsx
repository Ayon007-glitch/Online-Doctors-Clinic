import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import API from "../services/api";

function ChooseConsultation() {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const userEmail = localStorage.getItem("userEmail");

    const [appointment, setAppointment] = useState(location.state?.appointment || null);
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [selectedType, setSelectedType] = useState(
        location.state?.appointment?.consultationType || ""
    );

    useEffect(() => {
        const loadDetails = async () => {
            if (!userEmail) {
                setError("Please login to continue.");
                setLoading(false);
                return;
            }

            try {
                let currentAppointment = appointment;

                if (!currentAppointment || String(currentAppointment.id) !== String(appointmentId)) {
                    const response = await API.get(
                        `/appointment/patient/${encodeURIComponent(userEmail)}`
                    );

                    currentAppointment = response.data.find(
                        item => String(item.id) === String(appointmentId)
                    );

                    if (!currentAppointment) {
                        setError("Appointment not found in your account.");
                        return;
                    }

                    setAppointment(currentAppointment);
                }

                if (currentAppointment.patientEmail?.toLowerCase() !== userEmail.toLowerCase()) {
                    setError("You are not authorized to access this appointment.");
                    return;
                }

                setSelectedType(currentAppointment.consultationType || "");

                const doctorResponse = await API.get(
                    `/appointment/doctor-details/${currentAppointment.doctorId}`
                );

                setDoctor(doctorResponse.data);

                if (currentAppointment.consultationType === "OFFLINE") {
                    setSuccess("Your offline appointment request has been submitted successfully. It is awaiting doctor confirmation.");
                } else if (
                    currentAppointment.consultationType === "ONLINE" &&
                    currentAppointment.paymentStatus === "PAID"
                ) {
                    setSuccess("Your online payment has been verified successfully. Your appointment is awaiting doctor confirmation.");
                }
            } catch (err) {
                console.error("Unable to load consultation details:", err);
                setError(err.response?.data?.message || "Unable to load appointment details.");
            } finally {
                setLoading(false);
            }
        };

        loadDetails();
    }, [appointmentId, userEmail]);

    // LOAD RAZORPAY CHECKOUT SCRIPT
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    // SELECT CONSULTATION TYPE
    const selectConsultation = async (type) => {
        setError("");
        setSuccess("");

        if (selectedType === type) {
            if (type === "OFFLINE") {
                setSuccess("Your offline appointment request has been submitted successfully and is awaiting doctor confirmation.");
            } else {
                setSuccess("Online consultation is already selected. You can proceed to payment.");
            }
            return;
        }

        if (selectedType && selectedType !== type) {
            setError(
                `You have already selected ${selectedType.toLowerCase()} consultation. You cannot switch consultation types.`
            );
            return;
        }

        setProcessing(type);

        try {
            const endpoint = type === "OFFLINE"
                ? `/appointment/${appointmentId}/offline`
                : `/appointment/${appointmentId}/online`;

            const response = await API.post(endpoint, null, {
                params: {
                    patientEmail: userEmail
                }
            });

            if (response.data?.success === false) {
                setError(response.data.message || "Unable to select consultation.");
                return;
            }

            const updatedAppointment = response.data?.data;

            if (updatedAppointment) {
                setAppointment(updatedAppointment);
                setSelectedType(updatedAppointment.consultationType || type);
            } else {
                setSelectedType(type);
            }

            if (type === "OFFLINE") {
                setSuccess(
                    "Offline appointment request submitted successfully! Your appointment is awaiting doctor confirmation."
                );
            } else {
                setSuccess(
                    "Online consultation selected successfully. You can now proceed to payment. Doctor confirmation is still pending."
                );
            }
        } catch (err) {
            console.error("Consultation selection failed:", err);
            setError(err.response?.data?.message || "Unable to select consultation. Please try again.");
        } finally {
            setProcessing("");
        }
    };

    // CREATE ORDER AND OPEN RAZORPAY CHECKOUT
    const handleOnlinePayment = async () => {
        setError("");
        setSuccess("");

        if (!userEmail) {
            setError("Please login to continue.");
            return;
        }

        if (!appointment || selectedType !== "ONLINE") {
            setError("Please select online consultation first.");
            return;
        }

        if (appointment.paymentStatus === "PAID") {
            setSuccess("Your payment has already been verified. Your appointment is awaiting doctor confirmation.");
            return;
        }

        setProcessing("PAYMENT");

        try {
            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                setError("Unable to load Razorpay Checkout. Please check your internet connection and try again.");
                return;
            }

            // CREATE ORDER THROUGH BACKEND
            const orderResponse = await API.post(
                `/appointment/${appointmentId}/payment/order`,
                null,
                {
                    params: {
                        patientEmail: userEmail
                    }
                }
            );

            if (orderResponse.data?.success === false) {
                throw new Error(orderResponse.data.message || "Unable to create payment order.");
            }

            const order = orderResponse.data?.data;

            if (!order?.keyId || !order?.orderId || !order?.amount) {
                throw new Error("Invalid payment order details received from server.");
            }

            const options = {
                key: order.keyId,
                amount: order.amount,
                currency: order.currency || "INR",
                name: "Online Doctors Clinic",
                description: `Online consultation with Dr. ${appointment.doctorName}`,
                order_id: order.orderId,
                prefill: {
                    email: userEmail,
                    name: appointment.patientName || ""
                },
                notes: {
                    appointmentId: String(appointmentId)
                },
                theme: {
                    color: "#0d6efd"
                },
                handler: async function (razorpayResponse) {
                    try {
                        setProcessing("VERIFYING");
                        setError("");

                        // Verifying PAYMENT THROUGH BACKEND
                        const verifyResponse = await API.post(
                            `/appointment/${appointmentId}/payment/verify`,
                            null,
                            {
                                params: {
                                    patientEmail: userEmail,
                                    razorpayOrderId: razorpayResponse.razorpay_order_id,
                                    razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                                    razorpaySignature: razorpayResponse.razorpay_signature
                                }
                            }
                        );

                        if (verifyResponse.data?.success === false) {
                            throw new Error(
                                verifyResponse.data.message || "Payment verification failed."
                            );
                        }

                        const verifiedAppointment = verifyResponse.data?.data;

                        if (verifiedAppointment) {
                            setAppointment(verifiedAppointment);
                        } else {
                            setAppointment(previous => ({
                                ...previous,
                                paymentStatus: "PAID"
                            }));
                        }

                        setSuccess(
                            "Payment verified successfully! Your online appointment is now awaiting doctor confirmation."
                        );
                    } catch (verifyError) {
                        console.error("Payment verification failed:", verifyError);
                        setError(
                            verifyError.response?.data?.message ||
                            verifyError.message ||
                            "Payment was received, but verification could not be completed. Please contact support before trying again."
                        );
                    } finally {
                        setProcessing("");
                    }
                },
                modal: {
                    ondismiss: function () {
                        setProcessing("");
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                console.error("Razorpay payment failed:", response.error);
                setError(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );
                setProcessing("");
            });

            razorpay.open();
        } catch (err) {
            console.error("Unable to start Razorpay payment:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to start payment. Please try again."
            );
            setProcessing("");
        }
    };

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading consultation details...</p>
            </div>
        );
    }

    if (error && !appointment) {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger">{error}</div>
                <button className="btn btn-primary" onClick={() => navigate("/my-appointments")}>
                    My Appointments
                </button>
            </div>
        );
    }

    const formatAddress = () => {
        if (!doctor) return "Clinic address not available";

        return [
            doctor.address,
            doctor.city,
            doctor.state,
            doctor.pincode
        ].filter(Boolean).join(", ") || "Clinic address not available";
    };

    const isLocked = Boolean(selectedType);
    const isPaid = appointment?.paymentStatus === "PAID";

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="text-center mb-4">
                        <h2 className="fw-bold">Choose Your Consultation</h2>
                        <p className="text-muted">
                            Select how you would like to consult your doctor.
                        </p>
                    </div>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success" role="status">
                            <h5 className="fw-bold mb-2">✓ Request update</h5>
                            <p className="mb-1">{success}</p>

                            {selectedType === "OFFLINE" && (
                                <div className="mt-3">
                                    <span className="badge bg-warning text-dark">
                                        Awaiting Doctor Confirmation
                                    </span>
                                    <p className="mt-2 mb-0">
                                        Your clinic visit will be confirmed once the doctor accepts your appointment.
                                    </p>
                                </div>
                            )}

                            {selectedType === "ONLINE" && isPaid && (
                                <div className="mt-3">
                                    <span className="badge bg-success">
                                        Payment Verified
                                    </span>
                                    <p className="mt-2 mb-0">
                                        Your appointment is awaiting doctor confirmation.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {appointment && (
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-3">Appointment Details</h5>
                                <div className="row">
                                    <div className="col-md-6 mb-2">
                                        <strong>Patient:</strong> {appointment.patientName}
                                    </div>
                                    <div className="col-md-6 mb-2">
                                        <strong>Doctor:</strong> {appointment.doctorName}
                                    </div>
                                    <div className="col-md-6 mb-2">
                                        <strong>Specialization:</strong> {appointment.specialization}
                                    </div>
                                    <div className="col-md-6 mb-2">
                                        <strong>Date:</strong> {appointment.appointmentDate}
                                    </div>
                                    <div className="col-md-6 mb-2">
                                        <strong>Time:</strong> {appointment.appointmentTime}
                                    </div>
                                    <div className="col-md-6 mb-2">
                                        <strong>Appointment ID:</strong> #{appointment.id}
                                    </div>
                                    <div className="col-md-6 mb-2">
                                        <strong>Booking Status:</strong>{" "}
                                        <span className="badge bg-warning text-dark">
                                            {appointment.status || "PENDING"}
                                        </span>
                                    </div>
                                    {selectedType === "ONLINE" && (
                                        <div className="col-md-6 mb-2">
                                            <strong>Payment Status:</strong>{" "}
                                            <span className={`badge ${isPaid ? "bg-success" : "bg-warning text-dark"}`}>
                                                {appointment.paymentStatus || "PENDING"}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="row g-4">
                        <div className="col-md-6">
                            <div className={`card h-100 shadow-sm ${selectedType === "OFFLINE" ? "border-success border-3" : "border-0"}`}>
                                <div className="card-body p-4 text-center">
                                    <div className="display-3 mb-3">🏥</div>
                                    <h4 className="fw-bold">Offline Consultation</h4>
                                    <p className="text-muted">
                                        Visit the doctor's clinic for an in-person consultation.
                                    </p>
                                    <h3 className="text-success fw-bold my-3">
                                        ₹{doctor?.offlineFee ?? "—"}
                                    </h3>

                                    {doctor?.offlineAvailable ? (
                                        <>
                                            <span className="badge bg-success mb-3">
                                                {selectedType === "OFFLINE" ? "Selected" : "Available"}
                                            </span>
                                            <button
                                                className={`btn ${selectedType === "OFFLINE" ? "btn-success" : "btn-outline-success"} w-100`}
                                                disabled={!!processing || (isLocked && selectedType !== "OFFLINE")}
                                                onClick={() => selectConsultation("OFFLINE")}
                                            >
                                                {processing === "OFFLINE"
                                                    ? "Please wait..."
                                                    : selectedType === "OFFLINE"
                                                        ? "Offline Consultation Selected"
                                                        : "Choose Clinic Visit"}
                                            </button>
                                        </>
                                    ) : (
                                        <span className="badge bg-secondary">Not Available</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <div className={`card h-100 shadow-sm ${selectedType === "ONLINE" ? "border-primary border-3" : "border-0"}`}>
                                <div className="card-body p-4 text-center">
                                    <div className="display-3 mb-3">💻</div>
                                    <h4 className="fw-bold">Online Consultation</h4>
                                    <p className="text-muted">
                                        Consult your doctor remotely through an online meeting.
                                    </p>
                                    <h3 className="text-primary fw-bold my-3">
                                        ₹{doctor?.onlineFee ?? "—"}
                                    </h3>

                                    {doctor?.onlineAvailable ? (
                                        <>
                                            <span className="badge bg-primary mb-3">
                                                {selectedType === "ONLINE" ? "Selected" : "Available"}
                                            </span>
                                            <button
                                                className={`btn ${selectedType === "ONLINE" ? "btn-primary" : "btn-outline-primary"} w-100`}
                                                disabled={!!processing || (isLocked && selectedType !== "ONLINE")}
                                                onClick={() => selectConsultation("ONLINE")}
                                            >
                                                {processing === "ONLINE"
                                                    ? "Please wait..."
                                                    : selectedType === "ONLINE"
                                                        ? "Online Consultation Selected"
                                                        : "Choose Online Consultation"}
                                            </button>
                                        </>
                                    ) : (
                                        <span className="badge bg-secondary">Not Available</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {selectedType === "OFFLINE" && (
                        <div className="card border-0 shadow-sm mt-4">
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-3">Clinic Visit Information</h5>
                                <p><strong>Clinic:</strong> {doctor?.clinicName || "Not provided"}</p>
                                <p><strong>Clinic Type:</strong> {doctor?.clinicType || "Not provided"}</p>
                                <p><strong>Address:</strong> {formatAddress()}</p>
                                <p><strong>Clinic Phone:</strong> {doctor?.clinicPhone || appointment?.clinicPhone || "Not provided"}</p>
                                <p><strong>Consultation Fee:</strong> ₹{appointment?.paymentAmount ?? doctor?.offlineFee ?? "—"}</p>
                                <p className="text-success mb-2">
                                    No online payment is required for this clinic visit.
                                </p>
                                <span className="badge bg-warning text-dark">
                                    Awaiting Doctor Confirmation
                                </span>
                                <p className="mt-2 mb-0 text-muted">
                                    Please wait for the doctor to accept your appointment before visiting the clinic.
                                </p>
                            </div>
                        </div>
                    )}

                    {selectedType === "ONLINE" && (
                        <div className="card border-0 shadow-sm mt-4">
                            <div className="card-body p-4 text-center">
                                <h5 className="fw-bold">Online Consultation Payment</h5>
                                <p className="mb-2">
                                    Amount to pay: <strong>₹{appointment?.paymentAmount ?? doctor?.onlineFee ?? "—"}</strong>
                                </p>

                                {isPaid ? (
                                    <>
                                        <span className="badge bg-success mb-3">
                                            Payment Verified
                                        </span>
                                        <p className="text-muted">
                                            Your payment is complete. Your appointment is awaiting doctor confirmation.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-muted">
                                            Complete your payment securely using Razorpay Test Mode.
                                        </p>
                                        <button
                                            className="btn btn-primary btn-lg px-5"
                                            onClick={handleOnlinePayment}
                                            disabled={!!processing}
                                        >
                                            {processing === "PAYMENT"
                                                ? "Creating Payment Order..."
                                                : processing === "VERIFYING"
                                                    ? "Verifying Payment..."
                                                    : "Pay Now"}
                                        </button>
                                        <p className="small text-muted mt-3 mb-0">
                                            This is a test payment integration. No real transaction should be made.
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="text-center mt-4">
                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => navigate("/my-appointments")}
                        >
                            Back to My Appointments
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ChooseConsultation;