import { useEffect, useState } from "react";
import API from "../services/api";

function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingIds, setProcessingIds] = useState([]);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const email = localStorage.getItem("doctorEmail");

    // Load appointments
    const loadAppointments = async () => {
        try {
            const profileRes = await API.get(
                `/doctors/profile/${email}`
            );

            const doctorName = profileRes.data.name;

            const appointmentRes = await API.get(
                `/appointment/doctor/${doctorName}`
            );

            setAppointments(appointmentRes.data || []);

        } catch (error) {
            console.error("Error loading appointments:", error);

            setMessage("Unable to load appointments.");
            setMessageType("danger");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, [email]);

    // Update appointment status
    const updateAppointmentStatus = async (id, action) => {
        const newStatus =
            action === "accept" ? "ACCEPTED" : "REJECTED";

        const previousAppointment = appointments.find(
            (appointment) => appointment.id === id
        );

        if (!previousAppointment) return;

        // Prevent multiple clicks on the same appointment
        if (processingIds.includes(id)) return;

        setMessage("");

        // Optimistic update: update UI immediately
        setAppointments((previousAppointments) =>
            previousAppointments.map((appointment) =>
                appointment.id === id
                    ? {
                          ...appointment,
                          status: newStatus,
                      }
                    : appointment
            )
        );

        setProcessingIds((previousIds) => [
            ...previousIds,
            id,
        ]);

        try {
            await API.put(`/appointment/${action}/${id}`);

            setMessage(
                action === "accept"
                    ? "Appointment accepted successfully!"
                    : "Appointment rejected successfully!"
            );

            setMessageType("success");

        } catch (error) {
            console.error(
                `Failed to ${action} appointment:`,
                error
            );

            // Rollback if backend request fails
            setAppointments((previousAppointments) =>
                previousAppointments.map((appointment) =>
                    appointment.id === id
                        ? previousAppointment
                        : appointment
                )
            );

            setMessage(
                action === "accept"
                    ? "Failed to accept appointment. Please try again."
                    : "Failed to reject appointment. Please try again."
            );

            setMessageType("danger");

        } finally {
            setProcessingIds((previousIds) =>
                previousIds.filter(
                    (processingId) => processingId !== id
                )
            );
        }
    };

    const acceptAppointment = (id) => {
        updateAppointmentStatus(id, "accept");
    };

    const rejectAppointment = (id) => {
        updateAppointmentStatus(id, "reject");
    };

    return (
        <div className="container mt-5 mb-5">

            <h2 className="mb-4">
                My Appointments
            </h2>

            {/* Success/Error Message */}
            {message && (
                <div
                    className={`alert alert-${messageType} alert-dismissible fade show`}
                    role="alert"
                >
                    {message}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setMessage("")}
                    />
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="text-center py-5">
                    <div
                        className="spinner-border text-primary"
                        role="status"
                    />

                    <p className="mt-3">
                        Loading appointments...
                    </p>
                </div>
            ) : appointments.length === 0 ? (
                <div className="alert alert-info text-center">
                    No appointments found.
                </div>
            ) : (
                <div className="table-responsive">

                    <table className="table table-bordered table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>Patient</th>
                                <th>Phone</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {appointments.map((appointment) => {

                                const isProcessing =
                                    processingIds.includes(
                                        appointment.id
                                    );

                                return (
                                    <tr key={appointment.id}>

                                        <td>
                                            {appointment.patientName}
                                        </td>

                                        <td>
                                            {appointment.patientPhone}
                                        </td>

                                        <td>
                                            {appointment.appointmentDate}
                                        </td>

                                        <td>
                                            {appointment.appointmentTime}
                                        </td>

                                        <td>
                                            <span
                                                className={`badge ${
                                                    appointment.status === "ACCEPTED"
                                                        ? "bg-success"
                                                        : appointment.status === "REJECTED"
                                                        ? "bg-danger"
                                                        : "bg-warning text-dark"
                                                }`}
                                            >
                                                {appointment.status}
                                            </span>

                                            {isProcessing && (
                                                <span className="ms-2 text-muted small">
                                                    Saving...
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            {appointment.status === "PENDING" ? (
                                                <>
                                                    <button
                                                        className="btn btn-success btn-sm me-2"
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            acceptAppointment(
                                                                appointment.id
                                                            )
                                                        }
                                                    >
                                                        {isProcessing
                                                            ? "Processing..."
                                                            : "Accept"}
                                                    </button>

                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            rejectAppointment(
                                                                appointment.id
                                                            )
                                                        }
                                                    >
                                                        {isProcessing
                                                            ? "Processing..."
                                                            : "Reject"}
                                                    </button>
                                                </>
                                            ) : (
                                                "-"
                                            )}
                                        </td>

                                    </tr>
                                );
                            })}
                        </tbody>

                    </table>

                </div>
            )}

        </div>
    );
}

export default DoctorAppointments;