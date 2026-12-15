
import { useEffect, useState } from "react";
import API from "../services/api";

const initialDoctor = {
    name: "", gender: "", email: "", phone: "",
    specialization: "", degree: "", experience: "",
    registrationNumber: "", consultationFee: "", languages: "",
    clinicName: "", clinicType: "", clinicPhone: "",
    city: "", state: "", pincode: "", address: "",
    clinicPhoto: "", onlineAvailable: false, offlineAvailable: false,
    onlineFee: "", offlineFee: "", appointmentDuration: "",
    openingTime: "", closingTime: "", availableDays: "",
    profilePhoto: "", degreeCertificate: "", identityProof: ""
};

const toTimeInput = (time) => {
    if (!time) return "";

    const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

    if (match) {
        let hour = Number(match[1]);
        const minute = match[2];
        const period = match[3].toUpperCase();

        if (period === "AM" && hour === 12) hour = 0;
        else if (period === "PM" && hour !== 12) hour += 12;

        return `${String(hour).padStart(2, "0")}:${minute}`;
    }

    return time.trim().slice(0, 5);
};

const toAmPm = (time) => {
    if (!time) return "";

    const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

    if (match) {
        return `${String(Number(match[1])).padStart(2, "0")}:${match[2]} ${match[3].toUpperCase()}`;
    }

    const parts = time.trim().match(/^(\d{1,2}):(\d{2})$/);

    if (!parts) return time;

    let hour = Number(parts[1]);
    const minute = parts[2];
    const period = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return `${String(hour).padStart(2, "0")}:${minute} ${period}`;
};

function DoctorProfile() {
    const [doctor, setDoctor] = useState(initialDoctor);
    const [originalDoctor, setOriginalDoctor] = useState(initialDoctor);
    const [editing, setEditing] = useState(false);
    const [photoError, setPhotoError] = useState(false);

    const [selectedFiles, setSelectedFiles] = useState({
        profilePhoto: null,
        clinicPhoto: null,
        degreeCertificate: null,
        identityProof: null
    });

    const email = localStorage.getItem("doctorEmail");

    // Generate profile photo URL
    const getPhotoUrl = (photoPath) => {
        if (!photoPath) return "";

        if (
            photoPath.startsWith("http://") ||
            photoPath.startsWith("https://")
        ) {
            return photoPath;
        }

        const filename = photoPath.split(/[\\/]/).pop();

        if (!filename) return "";

        const baseURL = API.defaults.baseURL || "http://localhost:8080";

        return `${baseURL.replace(/\/$/, "")}/doctors/profile-photo/${encodeURIComponent(filename)}`;
    };

    // Normalize doctor profile data
    const normalizeProfile = (data) => ({
        ...initialDoctor,
        ...data,
        openingTime: toTimeInput(data.openingTime),
        closingTime: toTimeInput(data.closingTime)
    });

    // Fetch doctor profile when page loads
    useEffect(() => {
        if (!email) {
            alert("Doctor is not logged in");
            return;
        }

        API.get(`/doctors/profile/${encodeURIComponent(email)}`)
            .then((response) => {
                const profile = normalizeProfile(response.data);

                setDoctor(profile);
                setOriginalDoctor(profile);
                setPhotoError(false);
            })
            .catch((error) => {
                console.log(error);
                alert("Unable to fetch doctor profile");
            });

    }, [email]);

    // Handle normal input changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setDoctor(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // Handle document selection
    const handleFileChange = (e) => {
        const { name, files } = e.target;

        if (!files || !files[0]) return;

        setSelectedFiles(previous => ({
            ...previous,
            [name]: files[0]
        }));
    };

    // UPDATED SAVE FUNCTION
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // STEP 1: Prepare doctor profile information
            const profileData = { ...doctor };

            profileData.openingTime = toAmPm(profileData.openingTime);
            profileData.closingTime = toAmPm(profileData.closingTime);

            // STEP 2: Send profile information as JSON
            const profileResponse = await API.put(
                "/doctors/update",
                profileData
            );

            if (!profileResponse.data.success) {
                alert(
                    profileResponse.data.message ||
                    "Profile update failed"
                );
                return;
            }

            // STEP 3: Check whether new documents are selected
            const hasFiles = Object.values(selectedFiles).some(
                file => file !== null
            );

            // STEP 4: Upload documents separately
            if (hasFiles) {
                const formData = new FormData();

                formData.append("email", email);

                Object.keys(selectedFiles).forEach(key => {
                    if (selectedFiles[key]) {
                        formData.append(key, selectedFiles[key]);
                    }
                });

                const documentResponse = await API.put(
                    "/doctors/update-documents",
                    formData
                );

                if (!documentResponse.data.success) {
                    alert(
                        documentResponse.data.message ||
                        "Document upload failed"
                    );
                    return;
                }
            }

            // STEP 5: Fetch the latest doctor profile
            const updatedResponse = await API.get(
                `/doctors/profile/${encodeURIComponent(email)}`
            );

            const updatedProfile = normalizeProfile(updatedResponse.data);

            setDoctor(updatedProfile);
            setOriginalDoctor(updatedProfile);

            // STEP 6: Clear selected files
            setSelectedFiles({
                profilePhoto: null,
                clinicPhoto: null,
                degreeCertificate: null,
                identityProof: null
            });

            setPhotoError(false);
            setEditing(false);

            alert("Doctor profile updated successfully");

        } catch (error) {
            console.log("Profile Update Error:", error);

            alert(
                error.response?.data?.message ||
                "Profile Update Failed"
            );
        }
    };

    // Cancel editing and restore original data
    const handleCancel = () => {
        setDoctor(originalDoctor);

        setSelectedFiles({
            profilePhoto: null,
            clinicPhoto: null,
            degreeCertificate: null,
            identityProof: null
        });

        setEditing(false);
    };

    // Reusable text input
    const renderInput = (label, name, type = "text", required = false) => (
        <div className="col-md-6 mb-3" key={name}>
            <label className="form-label">{label}</label>

            <input
                type={type}
                className="form-control"
                name={name}
                value={doctor[name] ?? ""}
                onChange={handleChange}
                disabled={!editing || name === "registrationNumber"}
                required={required && editing}
                min={type === "number" ? "0" : undefined}
            />
        </div>
    );

    // Reusable checkbox
    const renderCheckbox = (label, name) => (
        <div className="col-md-6 mb-3" key={name}>
            <div className="form-check mt-4">
                <input
                    type="checkbox"
                    className="form-check-input"
                    id={name}
                    name={name}
                    checked={Boolean(doctor[name])}
                    onChange={handleChange}
                    disabled={!editing}
                />

                <label className="form-check-label" htmlFor={name}>
                    {label}
                </label>
            </div>
        </div>
    );

    // Reusable file input
    const renderFileInput = (label, name, accept) => (
        <div className="col-md-6 mb-3" key={name}>
            <label className="form-label">{label}</label>

            <input
                type="file"
                className="form-control"
                name={name}
                accept={accept}
                onChange={handleFileChange}
                disabled={!editing}
            />

            <small className="text-muted">
                {selectedFiles[name]
                    ? `Selected: ${selectedFiles[name].name}`
                    : doctor[name]
                        ? "Document already uploaded. Choose a new file to replace it."
                        : "No document uploaded."}
            </small>
        </div>
    );

    return (
        <div className="container mt-5 mb-5">
            <div className="card shadow">

                <div className="card-header bg-primary text-white">
                    <h2 className="mb-0">Doctor Profile</h2>
                </div>

                <div className="card-body">

                    {/* Doctor Profile Photo */}
                    <div className="text-center mb-4">
                        {doctor.profilePhoto && !photoError ? (
                            <img
                                src={getPhotoUrl(doctor.profilePhoto)}
                                alt="Doctor Profile"
                                onError={() => setPhotoError(true)}
                                style={{
                                    width: "130px",
                                    height: "130px",
                                    objectFit: "cover",
                                    borderRadius: "50%",
                                    border: "3px solid #0d6efd"
                                }}
                            />
                        ) : (
                            <div
                                className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center mx-auto"
                                style={{
                                    width: "130px",
                                    height: "130px",
                                    fontSize: "40px"
                                }}
                            >
                                {doctor.name?.charAt(0)?.toUpperCase() || "D"}
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>

                        {/* Personal Information */}
                        <h4 className="mb-3">Personal Information</h4>

                        <div className="row">
                            {renderInput("Full Name", "name", "text", true)}
                            {renderInput("Gender", "gender")}
                            {renderInput("Email", "email", "email")}
                            {renderInput("Phone", "phone", "tel", true)}
                        </div>

                        <hr />

                        {/* Professional Information */}
                        <h4 className="mb-3">Professional Information</h4>

                        <div className="row">
                            {renderInput("Specialization", "specialization", "text", true)}
                            {renderInput("Medical Degree", "degree", "text", true)}
                            {renderInput("Experience (Years)", "experience", "number", true)}
                            {renderInput("Medical Registration Number", "registrationNumber")}
                            {renderInput("Languages", "languages", "text", true)}
                        </div>

                        <hr />

                        {/* Clinic Information */}
                        <h4 className="mb-3">Clinic Information</h4>

                        <div className="row">
                            {renderInput("Clinic / Hospital Name", "clinicName", "text", true)}
                            {renderInput("Clinic Type", "clinicType")}
                            {renderInput("Clinic Phone", "clinicPhone", "tel")}
                            {renderInput("City", "city", "text", true)}
                            {renderInput("State", "state", "text", true)}
                            {renderInput("PIN Code", "pincode")}

                            <div className="col-12 mb-3">
                                <label className="form-label">
                                    Complete Address
                                </label>

                                <textarea
                                    className="form-control"
                                    name="address"
                                    rows="3"
                                    value={doctor.address || ""}
                                    onChange={handleChange}
                                    disabled={!editing}
                                />
                            </div>
                        </div>

                        <hr />

                        {/* Consultation and Availability */}
                        <h4 className="mb-3">
                            Consultation & Availability
                        </h4>

                        <div className="row">
                            {renderCheckbox("Online Consultation Available", "onlineAvailable")}
                            {renderCheckbox("Offline Consultation Available", "offlineAvailable")}

                            {renderInput("Online Consultation Fee (₹)", "onlineFee", "number")}
                            {renderInput("Offline Consultation Fee (₹)", "offlineFee", "number")}
                            {renderInput("Appointment Duration (Minutes)", "appointmentDuration", "number")}
                            {renderInput("Opening Time", "openingTime", "time")}
                            {renderInput("Closing Time", "closingTime", "time")}
                            {renderInput("Available Days", "availableDays")}
                        </div>

                        <hr />

                        {/* Uploaded Documents */}
                        <h4 className="mb-3">Uploaded Documents</h4>

                        <div className="row">
                            {renderFileInput(
                                "Profile Photo",
                                "profilePhoto",
                                "image/jpeg,image/png,image/webp"
                            )}

                            {renderFileInput(
                                "Clinic Photo",
                                "clinicPhoto",
                                "image/jpeg,image/png,image/webp"
                            )}

                            {renderFileInput(
                                "Degree Certificate",
                                "degreeCertificate",
                                "image/jpeg,image/png,application/pdf"
                            )}

                            {renderFileInput(
                                "Identity Proof",
                                "identityProof",
                                "image/jpeg,image/png,application/pdf"
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-4">

                            {!editing && (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setEditing(true)}
                                >
                                    Edit Profile
                                </button>
                            )}

                            {editing && (
                                <>
                                    <button
                                        type="submit"
                                        className="btn btn-success me-2"
                                    >
                                        Save Changes
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={handleCancel}
                                    >
                                        Cancel
                                    </button>
                                </>
                            )}

                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}

export default DoctorProfile;
