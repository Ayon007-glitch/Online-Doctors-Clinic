import { useState, useEffect } from "react";
import API from "../services/api";
import { useLocation, useNavigate } from "react-router-dom";

function BookAppointment() {
    const location = useLocation();
    const navigate = useNavigate();
    const selectedDoctor = location.state?.doctor;
    const userEmail = localStorage.getItem("userEmail");

    const [appointment, setAppointment] = useState({
        patientName: "",
        patientEmail: userEmail || "",
        patientPhone: "",
        doctorName: selectedDoctor ? selectedDoctor.name : "",
        specialization: selectedDoctor ? selectedDoctor.specialization : "",
        appointmentDate: "",
        appointmentTime: ""
    });

    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [doctorId, setDoctorId] = useState(selectedDoctor?.id || "");
    const [availableDates, setAvailableDates] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [datesLoading, setDatesLoading] = useState(false);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [booking, setBooking] = useState(false);
    const [error, setError] = useState("");

    const today = new Date();
    const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    // LOAD PATIENT PROFILE
    useEffect(() => {
        const loadPatientProfile = async () => {
            if (!userEmail) {
                setError("Please login before booking an appointment.");
                setLoading(false);
                return;
            }
            try {
                const response = await API.get(`/users/profile/${encodeURIComponent(userEmail)}`);
                if (response.data) {
                    setAppointment(prev => ({
                        ...prev,
                        patientName: response.data.name || "",
                        patientEmail: response.data.email || userEmail,
                        patientPhone: response.data.phone || ""
                    }));
                }
            } catch (err) {
                console.error("Unable to load patient profile:", err);
                setError("Unable to load your profile details.");
            } finally {
                setLoading(false);
            }
        };
        loadPatientProfile();
    }, [userEmail]);

    // LOAD SPECIALIZATIONS
    useEffect(() => {
        const loadSpecializations = async () => {
            try {
                const response = await API.get("/doctors/specializations");
                setSpecializations(response.data || []);
            } catch (err) {
                console.error("Unable to load specializations:", err);
                setError("Unable to load doctor specializations.");
            }
        };
        loadSpecializations();
    }, []);

    // LOAD DOCTORS ACCORDING TO SPECIALIZATION
    useEffect(() => {
        const loadDoctors = async () => {
            if (selectedDoctor) {
                setDoctors([selectedDoctor]);
                setDoctorId(selectedDoctor.id || "");
                return;
            }
            if (!appointment.specialization) {
                setDoctors([]);
                return;
            }
            try {
                const response = await API.get(`/doctors/specialization/${encodeURIComponent(appointment.specialization)}`); // encodeURIComponent(appointment.specialization) is a built-in JavaScript function that converts text into a safe format that can be used inside a web address (URL).
                setDoctors(response.data || []);
            } catch (err) {
                console.error("Unable to load doctors:", err);
                setDoctors([]);
                setError("Unable to load doctors. Please try again.");
            }
        };
        loadDoctors();
    }, [appointment.specialization, selectedDoctor]);

    // LOAD AVAILABLE DATES FOR SELECTED DOCTOR
    useEffect(() => {
        const loadAvailableDates = async () => {
            setAvailableDates([]);
            setAvailableSlots([]);
            if (!doctorId) return;

            setDatesLoading(true);
            try {
                const response = await API.get(`/appointment/available-dates/${doctorId}`);
                const dates = Array.isArray(response.data) ? response.data : [];
                setAvailableDates(dates);
            } catch (err) {
                console.error("Unable to load available dates:", err);
                setAvailableDates([]);
                setError("Unable to load available dates. Please try again.");
            } finally {
                setDatesLoading(false);
            }
        };
        loadAvailableDates();
    }, [doctorId]);

    // LOAD AVAILABLE SLOTS WHEN DATE IS SELECTED
    useEffect(() => {
        const loadAvailableSlots = async () => {
            setAvailableSlots([]);
            if (!doctorId || !appointment.appointmentDate) return;

            setSlotsLoading(true);
            setAppointment(prev => ({ ...prev, appointmentTime: "" }));
            try {
                const response = await API.get(
                    `/appointment/available-slots/${doctorId}/${appointment.appointmentDate}`
                );
                setAvailableSlots(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error("Unable to load available slots:", err);
                setAvailableSlots([]);
                setError("Unable to load available appointment times. Please try again.");
            } finally {
                setSlotsLoading(false);
            }
        };
        loadAvailableSlots();
    }, [doctorId, appointment.appointmentDate]);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;
        setError("");

        if (name === "specialization") {
            setDoctorId("");
            setAvailableDates([]);
            setAvailableSlots([]);
            setAppointment(prev => ({
                ...prev,
                specialization: value,
                doctorName: "",
                appointmentDate: "",
                appointmentTime: ""
            }));
            return;
        }

        if (name === "doctorName") {
            const doctor = doctors.find(item => item.name === value);
            setDoctorId(doctor?.id || "");
            setAvailableDates([]);
            setAvailableSlots([]);
            setAppointment(prev => ({
                ...prev,
                doctorName: value,
                appointmentDate: "",
                appointmentTime: ""
            }));
            return;
        }

        if (name === "appointmentDate") {
            setAvailableSlots([]);
            setAppointment(prev => ({
                ...prev,
                appointmentDate: value,
                appointmentTime: ""
            }));
            return;
        }

        setAppointment(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // VALIDATE APPOINTMENT FORM
    const validateForm = () => {
        if (!appointment.patientName.trim()) {
            return "Please enter patient name.";
        }
        if (!appointment.patientEmail) {
            return "Patient email is missing. Please login again.";
        }
        if (!/^[0-9]{10}$/.test(appointment.patientPhone)) {
            return "Please enter a valid 10-digit phone number.";
        }
        if (!appointment.specialization) {
            return "Please select a specialization.";
        }
        if (!appointment.doctorName || !doctorId) {
            return "Please select a doctor.";
        }
        if (!appointment.appointmentDate) {
            return "Please select an appointment date.";
        }
        if (!availableDates.includes(appointment.appointmentDate)) {
            return "Please select a date from the doctor's available dates.";
        }
        if (appointment.appointmentDate < minDate) {
            return "Appointment date cannot be in the past.";
        }
        if (!appointment.appointmentTime) {
            return "Please select an available appointment time.";
        }
        if (!availableSlots.includes(appointment.appointmentTime)) {
            return "This appointment slot is no longer available. Please select another time.";
        }
        return "";
    };

    // BOOK APPOINTMENT AND REDIRECT TO CONSULTATION SELECTION
    const bookAppointment = async (e) => {
        e.preventDefault();
        setError("");

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setBooking(true);
        try {
            const bookingData = {
                ...appointment,
                doctorId: Number(doctorId)
            };

            const response = await API.post("/appointment/book", bookingData);

            if (response.data?.success === false) {
                setError(response.data.message || "This appointment slot is unavailable.");
                return;
            }

            const savedAppointment = response.data?.data;

            if (!savedAppointment?.id) {
                setError("Appointment was submitted, but its ID could not be retrieved. Please check your appointments before trying again.");
                return;
            }

            navigate(`/choose-consultation/${savedAppointment.id}`, {
                state: {
                    appointment: savedAppointment
                }
            });

        } catch (err) {
            console.error("Appointment booking failed:", err);
            setError(err.response?.data?.message || "Appointment booking failed. Please try again.");

            // REFRESH SLOTS IF ANOTHER PATIENT BOOKED THE SLOT
            try {
                const slotsResponse = await API.get(
                    `/appointment/available-slots/${doctorId}/${appointment.appointmentDate}`
                );
                setAvailableSlots(Array.isArray(slotsResponse.data) ? slotsResponse.data : []);
            } catch (refreshError) {
                console.error("Unable to refresh available slots:", refreshError);
            }
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading your profile...</p>
            </div>
        );
    }

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-lg-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4 p-md-5">
                            <h2 className="mb-2">Book an Appointment</h2>
                            <p className="text-muted mb-4">
                                Schedule your consultation with a doctor. Please provide the details below.
                            </p>
                            <hr />

                            {error && <div className="alert alert-danger">{error}</div>}

                            <form onSubmit={bookAppointment}>
                                <h5 className="mb-3">Patient Information</h5>

                                <div className="mb-3">
                                    <label className="form-label">Patient Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="patientName"
                                        placeholder="Enter patient name"
                                        value={appointment.patientName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Email Address</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={appointment.patientEmail}
                                        readOnly
                                    />
                                    <small className="text-muted">Your registered email address.</small>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        name="patientPhone"
                                        placeholder="Enter 10-digit phone number"
                                        value={appointment.patientPhone}
                                        onChange={handleChange}
                                        maxLength="10"
                                        pattern="[0-9]{10}"
                                        required
                                    />
                                </div>

                                <hr />
                                <h5 className="mb-3">Doctor Information</h5>

                                <div className="mb-3">
                                    <label className="form-label">Select Specialization</label>
                                    <select
                                        className="form-select"
                                        name="specialization"
                                        value={appointment.specialization}
                                        onChange={handleChange}
                                        disabled={!!selectedDoctor}
                                        required
                                    >
                                        <option value="">Choose specialization</option>
                                        {specializations.map(specialization => (
                                            <option key={specialization} value={specialization}>
                                                {specialization}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label">Select Doctor</label>
                                    <select
                                        className="form-select"
                                        name="doctorName"
                                        value={appointment.doctorName}
                                        onChange={handleChange}
                                        disabled={!!selectedDoctor}
                                        required
                                    >
                                        <option value="">Choose doctor</option>
                                        {doctors.map(doctor => (
                                            <option key={doctor.id} value={doctor.name}>
                                                {doctor.name}
                                            </option>
                                        ))}
                                    </select>
                                    {selectedDoctor && (
                                        <small className="text-muted">
                                            You selected this doctor from their profile.
                                        </small>
                                    )}
                                </div>

                                <hr />
                                <h5 className="mb-3">Appointment Schedule</h5>

                                <div className="mb-3">
                                    <label className="form-label">Available Appointment Dates</label>
                                    <select
                                        className="form-select"
                                        name="appointmentDate"
                                        value={appointment.appointmentDate}
                                        onChange={handleChange}
                                        disabled={!doctorId || datesLoading || availableDates.length === 0}
                                        required
                                    >
                                        <option value="">
                                            {datesLoading
                                                ? "Loading available dates..."
                                                : !doctorId
                                                    ? "First select a doctor"
                                                    : availableDates.length === 0
                                                        ? "No available dates"
                                                        : "Choose an available date"}
                                        </option>
                                        {availableDates.map(date => (
                                            <option key={date} value={date}>
                                                {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                                                    weekday: "long",
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric"
                                                })}
                                            </option>
                                        ))}
                                    </select>
                                    {datesLoading && (
                                        <small className="text-muted">
                                            Checking the doctor's working days...
                                        </small>
                                    )}
                                    {!datesLoading && doctorId && availableDates.length === 0 && (
                                        <small className="text-danger">
                                            This doctor has no available appointment dates in the next 30 days.
                                        </small>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <label className="form-label">Available Appointment Times</label>
                                    <select
                                        className="form-select"
                                        name="appointmentTime"
                                        value={appointment.appointmentTime}
                                        onChange={handleChange}
                                        disabled={!appointment.appointmentDate || slotsLoading || availableSlots.length === 0}
                                        required
                                    >
                                        <option value="">
                                            {slotsLoading
                                                ? "Loading available times..."
                                                : !appointment.appointmentDate
                                                    ? "First select a date"
                                                    : availableSlots.length === 0
                                                        ? "No available slots"
                                                        : "Choose an available time"}
                                        </option>
                                        {availableSlots.map(slot => (
                                            <option key={slot} value={slot}>
                                                {slot}
                                            </option>
                                        ))}
                                    </select>
                                    {slotsLoading && (
                                        <small className="text-muted">
                                            Checking doctor's schedule...
                                        </small>
                                    )}
                                    {!slotsLoading && appointment.appointmentDate && availableSlots.length === 0 && (
                                        <small className="text-danger">
                                            No available appointments on this date. Please choose another date.
                                        </small>
                                    )}
                                </div>

                                <hr />
                                <h5 className="mb-3">Appointment Summary</h5>

                                <div className="bg-light rounded p-3 mb-4">
                                    <p className="mb-2"><strong>Patient:</strong> {appointment.patientName || "-"}</p>
                                    <p className="mb-2"><strong>Doctor:</strong> {appointment.doctorName || "-"}</p>
                                    <p className="mb-2"><strong>Specialization:</strong> {appointment.specialization || "-"}</p>
                                    <p className="mb-2"><strong>Date:</strong> {appointment.appointmentDate || "-"}</p>
                                    <p className="mb-0"><strong>Time:</strong> {appointment.appointmentTime || "-"}</p>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-success btn-lg w-100"
                                    disabled={booking || datesLoading || slotsLoading}
                                >
                                    {booking ? "Booking Appointment..." : "Confirm Appointment"}
                                </button>

                                <p className="text-muted text-center mt-3 mb-0">
                                    You will choose your consultation type after booking.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BookAppointment;