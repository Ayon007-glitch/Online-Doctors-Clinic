
import { useEffect, useState } from "react";
import API from "../services/api";

function PendingDoctors() {
    const [requests, setRequests] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [loading, setLoading] = useState(true);

    const getFileUrl = (filePath) => {
        if (!filePath) return null;

        if (
            filePath.startsWith("http://") ||
            filePath.startsWith("https://")
        ) {
            return filePath;
        }

        return `${API.defaults.baseURL}/${filePath.replace(/^\/+/, "")}`;
    };

    const loadRequests = async () => {
        try {
            const res = await API.get("/admin/pending-doctors");
            setRequests(res.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load pending requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const viewDetails = async (id) => {
        try {
            const res = await API.get(`/admin/doctor/${id}`);
            setSelectedDoctor(res.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load doctor details");
        }
    };

    const approveDoctor = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to approve this doctor application?"
        );

        if (!confirmed) return;

        try {
            const res = await API.put(`/admin/approve/${id}`);
            alert(res.data.message || res.data);
            setSelectedDoctor(null);
            loadRequests();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Unable to approve doctor");
        }
    };

    const rejectDoctor = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to reject this doctor application?"
        );

        if (!confirmed) return;

        try {
            const res = await API.put(`/admin/reject/${id}`);
            alert(res.data.message || res.data);
            setSelectedDoctor(null);
            loadRequests();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Unable to reject doctor");
        }
    };

    if (loading) {
        return (
            <div className="container mt-5">
                <h4>Loading pending doctor requests...</h4>
            </div>
        );
    }

    return (
        <div className="container mt-5 mb-5">
            <h2>Pending Doctor Requests</h2>

            <p className="text-muted">
                Review doctor applications before making an approval decision.
            </p>

            <hr />

            {requests.length === 0 ? (
                <div className="alert alert-info">
                    No pending doctor applications found.
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Specialization</th>
                                <th>Experience</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {requests.map((doctor) => (
                                <tr key={doctor.id}>
                                    <td>{doctor.name}</td>
                                    <td>{doctor.email}</td>
                                    <td>{doctor.specialization}</td>
                                    <td>{doctor.experience} years</td>
                                    <td>
                                        <span className="badge bg-warning text-dark">
                                            {doctor.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => viewDetails(doctor.id)}
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedDoctor && (
                <div className="card shadow mt-4">
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                        <h4 className="mb-0">Doctor Application Details</h4>

                        <button
                            className="btn btn-light btn-sm"
                            onClick={() => setSelectedDoctor(null)}
                        >
                            Close
                        </button>
                    </div>

                    <div className="card-body">
                        <h5>Personal Information</h5>
                        <p><strong>Name:</strong> {selectedDoctor.name}</p>
                        <p><strong>Gender:</strong> {selectedDoctor.gender}</p>
                        <p><strong>Email:</strong> {selectedDoctor.email}</p>
                        <p><strong>Phone:</strong> {selectedDoctor.phone}</p>

                        <hr />

                        <h5>Professional Information</h5>
                        <p><strong>Specialization:</strong> {selectedDoctor.specialization}</p>
                        <p><strong>Degree:</strong> {selectedDoctor.degree}</p>
                        <p><strong>Experience:</strong> {selectedDoctor.experience} years</p>
                        <p><strong>Registration Number:</strong> {selectedDoctor.registrationNumber}</p>
                        <p><strong>Languages:</strong> {selectedDoctor.languages}</p>

                        <hr />

                        <h5>Clinic Information</h5>
                        <p><strong>Clinic Name:</strong> {selectedDoctor.clinicName}</p>
                        <p><strong>Clinic Type:</strong> {selectedDoctor.clinicType}</p>
                        <p><strong>Clinic Phone:</strong> {selectedDoctor.clinicPhone}</p>
                        <p><strong>Address:</strong> {selectedDoctor.address}</p>
                        <p><strong>City:</strong> {selectedDoctor.city}</p>
                        <p><strong>State:</strong> {selectedDoctor.state}</p>
                        <p><strong>Pincode:</strong> {selectedDoctor.pincode}</p>

                        <hr />

                        <h5>Consultation Fees</h5>
                        <p><strong>Consultation Fee:</strong> ₹{selectedDoctor.consultationFee}</p>
                        <p><strong>Online Fee:</strong> ₹{selectedDoctor.onlineFee}</p>
                        <p><strong>Offline Fee:</strong> ₹{selectedDoctor.offlineFee}</p>

                        <hr />

                        <h5>Availability</h5>
                        <p><strong>Online Available:</strong> {String(selectedDoctor.onlineAvailable)}</p>
                        <p><strong>Offline Available:</strong> {String(selectedDoctor.offlineAvailable)}</p>
                        <p><strong>Opening Time:</strong> {selectedDoctor.openingTime || "Not provided"}</p>
                        <p><strong>Closing Time:</strong> {selectedDoctor.closingTime || "Not provided"}</p>
                        <p><strong>Available Days:</strong> {selectedDoctor.availableDays || "Not provided"}</p>
                        <p><strong>Appointment Duration:</strong> {selectedDoctor.appointmentDuration ?? "Not provided"} minutes</p>

                        <hr />

                        <h5>Submitted Documents</h5>

                        <p>
                            <strong>Profile Photo:</strong>{" "}
                            {selectedDoctor.profilePhoto ? (
                                <a
                                    href={getFileUrl(selectedDoctor.profilePhoto)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Profile Photo
                                </a>
                            ) : "Not uploaded"}
                        </p>

                        <p>
                            <strong>Clinic Photo:</strong>{" "}
                            {selectedDoctor.clinicPhoto ? (
                                <a
                                    href={getFileUrl(selectedDoctor.clinicPhoto)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Clinic Photo
                                </a>
                            ) : "Not uploaded"}
                        </p>

                        <p>
                            <strong>Degree Certificate:</strong>{" "}
                            {selectedDoctor.degreeCertificate ? (
                                <a
                                    href={getFileUrl(selectedDoctor.degreeCertificate)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Degree Certificate
                                </a>
                            ) : "Not uploaded"}
                        </p>

                        <p>
                            <strong>Identity Proof:</strong>{" "}
                            {selectedDoctor.identityProof ? (
                                <a
                                    href={getFileUrl(selectedDoctor.identityProof)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Identity Proof
                                </a>
                            ) : "Not uploaded"}
                        </p>

                        <hr />

                        <div className="d-flex gap-3">
                            <button
                                className="btn btn-success"
                                onClick={() => approveDoctor(selectedDoctor.id)}
                            >
                                Approve Doctor
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => rejectDoctor(selectedDoctor.id)}
                            >
                                Reject Doctor
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PendingDoctors;
