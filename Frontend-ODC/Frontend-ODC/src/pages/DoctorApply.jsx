import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import {
    FaUserMd, FaEnvelope, FaLock, FaPhone, FaVenusMars,
    FaStethoscope, FaGraduationCap, FaBriefcase, FaIdCard,
    FaMoneyBillWave, FaLanguage, FaHospital, FaCity,
    FaMapMarkerAlt, FaClock, FaCalendarAlt
} from "react-icons/fa";
import "./DoctorApply.css";

const initialDoctor = {
    name: "", gender: "", email: "", password: "", phone: "",
    specialization: "", degree: "", experience: "", registrationNumber: "", languages: "",
    clinicName: "", clinicType: "", clinicPhone: "", city: "", state: "", pincode: "", address: "",
    onlineFee: "", offlineFee: "", onlineAvailable: true, offlineAvailable: true,
    openingTime: "", closingTime: "", availableDays: [], appointmentDuration: "30"
};

const initialFiles = {
    profilePhotoFile: null,
    degreeCertificateFile: null,
    identityProofFile: null,
    clinicPhotoFile: null
};

const days = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday"
];

// Time options in 15-minute intervals with AM/PM.
const timeOptions = [];
for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        const displayMinute = String(minute).padStart(2, "0");
        const value = `${String(displayHour).padStart(2, "0")}:${displayMinute} ${period}`;
        timeOptions.push(value);
    }
}
// Converting AM/PM time into minutes for correct comparison.
const timeToMinutes = (time) => {
    if (!time) return null;
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3].toUpperCase();
    if (hour < 1 || hour > 12 || minute > 59) return null;
    if (period === "AM" && hour === 12) hour = 0;
    if (period === "PM" && hour !== 12) hour += 12;
    return hour * 60 + minute;
};

function DoctorApply() {
    const [doctor, setDoctor] = useState(initialDoctor);
    const [files, setFiles] = useState(initialFiles);
    const [loading, setLoading] = useState(false);
    const [photoError, setPhotoError] = useState(false);
    const [photoPreview, setPhotoPreview] = useState("");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setDoctor(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleDayChange = (day) => {
        setDoctor(prev => ({
            ...prev,
            availableDays: prev.availableDays.includes(day)
                ? prev.availableDays.filter(d => d !== day)
                : [...prev.availableDays, day]
        }));
    };

    const handleFileChange = (e) => {
        const { name, files: selectedFiles } = e.target;
        const file = selectedFiles[0];
        if (!file) return;

        const allowedTypes = {
            profilePhotoFile: ["image/jpeg", "image/png", "image/webp"],
            degreeCertificateFile: ["application/pdf", "image/jpeg", "image/png"],
            identityProofFile: ["application/pdf", "image/jpeg", "image/png"],
            clinicPhotoFile: ["image/jpeg", "image/png", "image/webp"]
        };

        if (!allowedTypes[name]?.includes(file.type)) {
            alert("Please select a supported image or PDF file.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Each file must be 5 MB or smaller.");
            e.target.value = "";
            return;
        }

        setFiles(prev => ({
            ...prev,
            [name]: file
        }));

        if (name === "profilePhotoFile") {
            setPhotoError(false);
        }
    };

    useEffect(() => {
        if (!files.profilePhotoFile) {
            setPhotoPreview("");
            return;
        }
        const previewUrl = URL.createObjectURL(files.profilePhotoFile);
        setPhotoPreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [files.profilePhotoFile]);

    const applyDoctor = async (e) => {
        e.preventDefault();

        if (!doctor.onlineAvailable && !doctor.offlineAvailable) {
            alert("Please select at least one consultation mode.");
            return;
        }

        if (doctor.availableDays.length === 0) {
            alert("Please select at least one available day.");
            return;
        }

        if (doctor.onlineAvailable && !doctor.onlineFee) {
            alert("Please enter your online consultation fee.");
            return;
        }

        if (doctor.offlineAvailable && !doctor.offlineFee) {
            alert("Please enter your offline consultation fee.");
            return;
        }

        if (!doctor.openingTime || !doctor.closingTime) {
            alert("Please select both opening and closing times.");
            return;
        }

        const openingMinutes = timeToMinutes(doctor.openingTime);
        const closingMinutes = timeToMinutes(doctor.closingTime);

        if (openingMinutes === null || closingMinutes === null ||
            closingMinutes <= openingMinutes) {
            alert("Closing time must be later than opening time.");
            return;
        }

        if (!files.profilePhotoFile) {
            alert("Please select your profile photo.");
            return;
        }

        if (!files.degreeCertificateFile) {
            alert("Please select your degree certificate.");
            return;
        }

        if (!files.identityProofFile) {
            alert("Please select your identity proof.");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            // normal doctor and clinic information.
            Object.entries(doctor).forEach(([key, value]) => {
                if (key !== "availableDays") {
                    formData.append(key, value ?? "");
                }
            });

            formData.set("experience", Number(doctor.experience));

            formData.set(
                "consultationFee",
                Number(doctor.offlineAvailable ? doctor.offlineFee : doctor.onlineFee)
            );

            formData.set("onlineFee", Number(doctor.onlineFee || 0));
            formData.set("offlineFee", Number(doctor.offlineFee || 0));
            formData.set("appointmentDuration", Number(doctor.appointmentDuration));

            // Available days as a comma-separated string.
            formData.set("availableDays", doctor.availableDays.join(","));

            Object.entries(files).forEach(([key, file]) => {
                if (file) {
                    formData.append(key, file);
                }
            });

            const response = await API.post("/doctor/apply", formData);

            alert(
                response.data.message ||
                "Doctor application submitted successfully!"
            );

            setDoctor({ ...initialDoctor });
            setFiles({ ...initialFiles });
            setPhotoError(false);
            e.target.reset();

        } catch (error) {
            console.error("Doctor application error:", error);
            alert(
                error.response?.data?.message ||
                "Application failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="doctor-apply-page">
            <div className="doctor-apply-container">
                <div className="row">
                    {/* LEFT PANEL */}
                    <div className="col-lg-4">
                        <div className="doctor-apply-left">
                            <h1>Become a Verified Doctor</h1>
                            <p>
                                Register your own clinic with YourDoctorNow.
                                Reach more patients and manage online and offline
                                appointments from one platform.
                            </p>
                            <ul>
                                <li>✔ Medical Council Verification</li>
                                <li>✔ Your Own Clinic Profile</li>
                                <li>✔ Online Appointment Management</li>
                                <li>✔ Offline Clinic Bookings</li>
                                <li>✔ Patient Management</li>
                                <li>✔ Verified Doctor Badge</li>
                            </ul>
                        </div>
                    </div>

                    {/* RIGHT PANEL */}
                    <div className="col-lg-8">
                        <div className="doctor-apply-right">
                            <h2>Doctor & Clinic Registration</h2>
                            <p>Complete all required information to register your clinic.</p>

                            <form onSubmit={applyDoctor}>
                                {/* PERSONAL INFORMATION */}
                                <div className="form-section">
                                    <h3>Personal Information</h3>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaUserMd />
                                                <input type="text" name="name" placeholder="Full Name" value={doctor.name} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaVenusMars />
                                                <select name="gender" value={doctor.gender} onChange={handleChange} required>
                                                    <option value="">Select Gender</option>
                                                    <option>Male</option>
                                                    <option>Female</option>
                                                    <option>Other</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaEnvelope />
                                                <input type="email" name="email" placeholder="Email Address" value={doctor.email} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaPhone />
                                                <input type="tel" name="phone" placeholder="Mobile Number" value={doctor.phone} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <div className="apply-input">
                                                <FaLock />
                                                <input type="password" name="password" placeholder="Create Password" value={doctor.password} onChange={handleChange} minLength="8" required />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* PROFESSIONAL INFORMATION */}
                                <div className="form-section">
                                    <h3>Professional Information</h3>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaStethoscope />
                                                <select name="specialization" value={doctor.specialization} onChange={handleChange} required>
                                                    <option value="">Select Specialization</option>
                                                    <option>Cardiologist</option>
                                                    <option>Dermatologist</option>
                                                    <option>Orthopedic</option>
                                                    <option>Neurologist</option>
                                                    <option>Pediatrician</option>
                                                    <option>Gynecologist</option>
                                                    <option>Ophthalmologist</option>
                                                    <option>ENT Specialist</option>
                                                    <option>Psychiatrist</option>
                                                    <option>Gastroenterologist</option>
                                                    <option>Endocrinologist</option>
                                                    <option>Pulmonologist</option>
                                                    <option>Nephrologist</option>
                                                    <option>Urologist</option>
                                                    <option>Oncologist</option>
                                                    <option>Dentist</option>
                                                    <option>General Surgeon</option>
                                                    <option>General Physician</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaGraduationCap />
                                                <input type="text" name="degree" placeholder="Medical Degree (MBBS, MD...)" value={doctor.degree} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaBriefcase />
                                                <input type="number" name="experience" placeholder="Years of Experience" min="0" value={doctor.experience} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaIdCard />
                                                <input type="text" name="registrationNumber" placeholder="Medical Registration Number" value={doctor.registrationNumber} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-12">
                                            <div className="apply-input">
                                                <FaLanguage />
                                                <input type="text" name="languages" placeholder="Languages (English, Hindi, Bengali...)" value={doctor.languages} onChange={handleChange} required />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* CLINIC INFORMATION */}
                                <div className="form-section">
                                    <h3>Clinic Information</h3>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaHospital />
                                                <input type="text" name="clinicName" placeholder="Clinic Name" value={doctor.clinicName} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaHospital />
                                                <select name="clinicType" value={doctor.clinicType} onChange={handleChange} required>
                                                    <option value="">Select Clinic Type</option>
                                                    <option>Private Clinic</option>
                                                    <option>Multispeciality Clinic</option>
                                                    <option>Hospital</option>
                                                    <option>Diagnostic Centre</option>
                                                    <option>Other</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaPhone />
                                                <input type="tel" name="clinicPhone" placeholder="Clinic Contact Number" value={doctor.clinicPhone} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaCity />
                                                <input type="text" name="city" placeholder="City" value={doctor.city} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaMapMarkerAlt />
                                                <input type="text" name="state" placeholder="State" value={doctor.state} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaMapMarkerAlt />
                                                <input type="text" name="pincode" placeholder="PIN Code" value={doctor.pincode} onChange={handleChange} required />
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <div className="apply-input textarea-input">
                                                <FaMapMarkerAlt />
                                                <textarea name="address" rows="4" placeholder="Complete Clinic Address" value={doctor.address} onChange={handleChange} required />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* CONSULTATION AND AVAILABILITY */}
                                <div className="form-section">
                                    <h3>Consultation Fees & Availability</h3>
                                    <div className="row">
                                        <div className="col-12 mb-3">
                                            <label>Consultation Modes</label>
                                            <div className="d-flex gap-4 flex-wrap">
                                                <label>
                                                    <input type="checkbox" name="onlineAvailable" checked={doctor.onlineAvailable} onChange={handleChange} />
                                                    {" "}Online Consultation
                                                </label>
                                                <label>
                                                    <input type="checkbox" name="offlineAvailable" checked={doctor.offlineAvailable} onChange={handleChange} />
                                                    {" "}Offline Clinic Visit
                                                </label>
                                            </div>
                                        </div>

                                        {doctor.onlineAvailable && (
                                            <div className="col-md-6">
                                                <div className="apply-input">
                                                    <FaMoneyBillWave />
                                                    <input type="number" name="onlineFee" placeholder="Online Fee (₹)" min="0" value={doctor.onlineFee} onChange={handleChange} required />
                                                </div>
                                            </div>
                                        )}

                                        {doctor.offlineAvailable && (
                                            <div className="col-md-6">
                                                <div className="apply-input">
                                                    <FaMoneyBillWave />
                                                    <input type="number" name="offlineFee" placeholder="Offline Fee (₹)" min="0" value={doctor.offlineFee} onChange={handleChange} required />
                                                </div>
                                            </div>
                                        )}

                                        {/* OPENING TIME WITH AM/PM */}
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaClock />
                                                <select name="openingTime" value={doctor.openingTime} onChange={handleChange} required>
                                                    <option value="">Select Opening Time</option>
                                                    {timeOptions.map(time => (
                                                        <option key={time} value={time}>{time}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {/* CLOSING TIME WITH AM/PM */}
                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaClock />
                                                <select name="closingTime" value={doctor.closingTime} onChange={handleChange} required>
                                                    <option value="">Select Closing Time</option>
                                                    {timeOptions.map(time => (
                                                        <option key={time} value={time}>{time}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="apply-input">
                                                <FaCalendarAlt />
                                                <select name="appointmentDuration" value={doctor.appointmentDuration} onChange={handleChange}>
                                                    <option value="15">15 Minutes</option>
                                                    <option value="20">20 Minutes</option>
                                                    <option value="30">30 Minutes</option>
                                                    <option value="45">45 Minutes</option>
                                                    <option value="60">60 Minutes</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="col-12 mt-3">
                                            <label className="mb-3">Available Days</label>
                                            <div className="d-flex flex-wrap gap-3">
                                                {days.map(day => (
                                                    <label key={day}>
                                                        <input type="checkbox" checked={doctor.availableDays.includes(day)} onChange={() => handleDayChange(day)} />
                                                        {" "}{day}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* DOCUMENTS AND PROFILE */}
                                <div className="form-section">
                                    <h3>Documents & Profile</h3>
                                    <p className="text-muted mb-4">
                                        Select your documents directly from your device.
                                        Supported formats and file-size limits are shown below.
                                    </p>
                                    <div className="row">
                                        <div className="col-12 mb-4">
                                            <label>Profile Photo *</label>
                                            <div className="apply-input">
                                                <FaUserMd />
                                                <input type="file" name="profilePhotoFile" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} required />
                                            </div>
                                            {photoPreview && !photoError && (
                                                <div className="profile-photo-preview">
                                                    <img src={photoPreview} alt="Doctor profile preview" onError={() => setPhotoError(true)} />
                                                </div>
                                            )}
                                            {photoError && <p className="text-danger">Unable to preview this photo.</p>}
                                            {files.profilePhotoFile && <p className="file-name">{files.profilePhotoFile.name}</p>}
                                            <small>JPG, PNG or WEBP. Maximum 5 MB.</small>
                                        </div>

                                        <div className="col-12 mb-4">
                                            <label>Degree Certificate *</label>
                                            <div className="apply-input">
                                                <FaGraduationCap />
                                                <input type="file" name="degreeCertificateFile" accept=".pdf,image/jpeg,image/png" onChange={handleFileChange} required />
                                            </div>
                                            {files.degreeCertificateFile && <p className="file-name">{files.degreeCertificateFile.name}</p>}
                                            <small>PDF, JPG or PNG. Maximum 5 MB.</small>
                                        </div>

                                        <div className="col-12 mb-4">
                                            <label>Identity Proof *</label>
                                            <div className="apply-input">
                                                <FaIdCard />
                                                <input type="file" name="identityProofFile" accept=".pdf,image/jpeg,image/png" onChange={handleFileChange} required />
                                            </div>
                                            {files.identityProofFile && <p className="file-name">{files.identityProofFile.name}</p>}
                                            <small>PDF, JPG or PNG. Maximum 5 MB.</small>
                                        </div>

                                        <div className="col-12 mb-4">
                                            <label>Clinic Photo (Optional)</label>
                                            <div className="apply-input">
                                                <FaHospital />
                                                <input type="file" name="clinicPhotoFile" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
                                            </div>
                                            {files.clinicPhotoFile && <p className="file-name">{files.clinicPhotoFile.name}</p>}
                                            <small>JPG, PNG or WEBP. Maximum 5 MB.</small>
                                        </div>
                                    </div>
                                </div>

                                {/* SUBMIT BUTTON */}
                                <button type="submit" className="apply-btn" disabled={loading}>
                                    {loading ? "Submitting Application..." : "Submit Doctor Registration"}
                                </button>
                            </form>

                            <div className="apply-footer">
                                Already Approved?{" "}
                                <Link to="/doctor-login">Doctor Login</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default DoctorApply;