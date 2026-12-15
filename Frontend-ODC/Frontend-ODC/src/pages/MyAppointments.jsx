import { useEffect, useMemo, useState } from "react";
import API from "../services/api";

function MyAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const email = localStorage.getItem("userEmail");

    useEffect(() => {
        const loadAppointments = async () => {
            if (!email) {
                setError("Please login to view your appointments.");
                setLoading(false);
                return;
            }
            try {
                const response = await API.get(
                    `/appointment/patient/${encodeURIComponent(email)}`
                );
                setAppointments(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error("Unable to load appointments:", err);
                setError("Unable to load appointments. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        loadAppointments();
    }, [email]);

    const counts = useMemo(() => ({
        ALL: appointments.length,
        PENDING: appointments.filter(a => a.status?.toUpperCase() === "PENDING").length,
        ACCEPTED: appointments.filter(a => a.status?.toUpperCase() === "ACCEPTED").length,
        REJECTED: appointments.filter(a => a.status?.toUpperCase() === "REJECTED").length,
        COMPLETED: appointments.filter(a => a.status?.toUpperCase() === "COMPLETED").length
    }), [appointments]);

    const filteredAppointments = useMemo(() => {
        if (activeFilter === "ALL") return appointments;
        return appointments.filter(
            appointment => appointment.status?.toUpperCase() === activeFilter
        );
    }, [appointments, activeFilter]);

    const formatTime = (time) => {
        if (!time) return "-";
        const match = time.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
        if (!match) return time;
        const hours = Number(match[1]);
        const minutes = match[2];
        const period = hours >= 12 ? "PM" : "AM";
        const displayHours = hours % 12 || 12;
        return `${String(displayHours).padStart(2, "0")}:${minutes} ${period}`;
    };

    const formatDate = (date) => {
        if (!date) return "-";
        const parts = date.split("-");
        if (parts.length !== 3) return date;
        const parsedDate = new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        );
        if (Number.isNaN(parsedDate.getTime())) return date;
        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatAmount = (amount) => {
        if (amount === null || amount === undefined || amount === "") return "-";
        return `₹${Number(amount).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const getStatusClass = (status) => {
        switch (status?.toUpperCase()) {
            case "PENDING":
                return "bg-warning text-dark";
            case "ACCEPTED":
                return "bg-success";
            case "REJECTED":
                return "bg-danger";
            case "COMPLETED":
                return "bg-primary";
            case "CANCELLED":
                return "bg-secondary";
            default:
                return "bg-secondary";
        }
    };

    const getPaymentClass = (status) => {
        switch (status?.toUpperCase()) {
            case "PAID":
                return "bg-success";
            case "FAILED":
                return "bg-danger";
            case "PENDING":
                return "bg-warning text-dark";
            case "NOT_INITIATED":
                return "bg-secondary";
            default:
                return "bg-secondary";
        }
    };

    const filters = [
        { label: "All", value: "ALL" },
        { label: "Pending", value: "PENDING" },
        { label: "Accepted", value: "ACCEPTED" },
        { label: "Rejected", value: "REJECTED" },
        { label: "Completed", value: "COMPLETED" }
    ];

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading your appointments...</p>
            </div>
        );
    }

    return (
        <div className="container mt-5 mb-5">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-1">My Appointments</h2>
                    <p className="text-muted mb-0">
                        View and track all your doctor appointments.
                    </p>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger">
                    {error}
                    <button
                        className="btn btn-sm btn-outline-danger ms-3"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!error && (
                <>
                    <div className="row g-3 mb-4">
                        <div className="col-6 col-md">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">Total</p>
                                    <h3 className="fw-bold mb-0">{counts.ALL}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">Pending</p>
                                    <h3 className="fw-bold text-warning mb-0">{counts.PENDING}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">Accepted</p>
                                    <h3 className="fw-bold text-success mb-0">{counts.ACCEPTED}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">Rejected</p>
                                    <h3 className="fw-bold text-danger mb-0">{counts.REJECTED}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <p className="text-muted mb-1">Completed</p>
                                    <h3 className="fw-bold text-primary mb-0">{counts.COMPLETED}</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card shadow-sm border-0">
                        <div className="card-body p-3 p-md-4">
                            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                                <h5 className="fw-bold mb-0">Appointment History</h5>
                                <span className="text-muted small">
                                    {filteredAppointments.length} appointment(s)
                                </span>
                            </div>

                            <div className="d-flex flex-wrap gap-2 mb-4">
                                {filters.map(filter => (
                                    <button
                                        key={filter.value}
                                        type="button"
                                        className={`btn btn-sm ${
                                            activeFilter === filter.value
                                                ? "btn-primary"
                                                : "btn-outline-primary"
                                        }`}
                                        onClick={() => setActiveFilter(filter.value)}
                                    >
                                        {filter.label} ({counts[filter.value]})
                                    </button>
                                ))}
                            </div>

                            {appointments.length === 0 ? (
                                <div className="text-center py-5">
                                    <h5>No appointments yet</h5>
                                    <p className="text-muted mb-0">
                                        Your booked appointments will appear here.
                                    </p>
                                </div>
                            ) : filteredAppointments.length === 0 ? (
                                <div className="text-center py-5">
                                    <h5>No {activeFilter.toLowerCase()} appointments</h5>
                                    <p className="text-muted mb-0">
                                        There are no appointments in this category.
                                    </p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-bordered table-hover align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Doctor</th>
                                                <th>Specialization</th>
                                                <th>Date</th>
                                                <th>Time</th>
                                                <th>Amount</th>
                                                <th>Payment</th>
                                                <th>Appointment Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredAppointments.map(appointment => (
                                                <tr key={appointment.id}>
                                                    <td className="fw-semibold">
                                                        {appointment.doctorName || "-"}
                                                    </td>
                                                    <td>{appointment.specialization || "-"}</td>
                                                    <td>{formatDate(appointment.appointmentDate)}</td>
                                                    <td>{formatTime(appointment.appointmentTime)}</td>
                                                    <td>{formatAmount(appointment.paymentAmount)}</td>
                                                    <td>
                                                        <span className={`badge ${getPaymentClass(appointment.paymentStatus)}`}>
                                                            {appointment.paymentStatus || "NOT INITIATED"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`badge ${getStatusClass(appointment.status)}`}>
                                                            {appointment.status || "UNKNOWN"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default MyAppointments;