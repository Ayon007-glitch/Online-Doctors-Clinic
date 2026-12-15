
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";

import {
    FaUser,
    FaCalendarAlt,
    FaLock,
    FaSignOutAlt,
    FaTachometerAlt,
    FaChevronDown,
    FaBell,
    FaHome,
    FaInfoCircle,
    FaUserMd,
    FaEnvelope,
    FaTimes
} from "react-icons/fa";

import API from "../../services/api";
import "./Navbar.css";

const API_BASE_URL = API.defaults.baseURL || "http://localhost:8080";

function getPhotoUrl(photoPath) {
    if (!photoPath) return "";

    if (
        photoPath.startsWith("http://") ||
        photoPath.startsWith("https://")
    ) {
        return photoPath;
    }

    const filename = photoPath.split(/[\\/]/).pop();

    if (!filename) return "";

    return `${API_BASE_URL.replace(/\/$/, "")}/doctors/profile-photo/${encodeURIComponent(filename)}`;
}

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const dropdownRef = useRef(null);

    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [profilePhoto, setProfilePhoto] = useState("");
    const [role, setRole] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const [showRoleModal, setShowRoleModal] = useState(false);

    // Load the latest doctor profile photo from the backend
    const loadDoctorPhoto = useCallback(async (doctorEmail) => {
        if (!doctorEmail) return;

        try {
            const response = await API.get(
                `/doctors/profile/${encodeURIComponent(doctorEmail)}`
            );

            const latestPhoto = response.data?.profilePhoto || "";

            setProfilePhoto(getPhotoUrl(latestPhoto));

            // Keep localStorage synchronized with the database
            localStorage.setItem("doctorProfilePhoto", latestPhoto);

            if (response.data?.name) {
                setName(response.data.name);
                localStorage.setItem("doctorName", response.data.name);
            }
        } catch (error) {
            console.error("Unable to refresh doctor profile photo:", error);
        }
    }, []);

    const loadUser = useCallback(() => {
        const doctorEmail = localStorage.getItem("doctorEmail") || "";
        const userEmail = localStorage.getItem("userEmail") || "";
        const adminEmail = localStorage.getItem("adminEmail") || "";

        const storedRole =
            localStorage.getItem("adminRole") ||
            localStorage.getItem("userRole") ||
            localStorage.getItem("role") ||
            (localStorage.getItem("adminLoggedIn") === "true" ? "admin" : "") ||
            (doctorEmail ? "doctor" : userEmail ? "patient" : "");

        const normalizedRole = storedRole.toLowerCase();

        const isAdmin = normalizedRole.includes("admin");
        const isDoctor = normalizedRole.includes("doctor");

        const currentRole = isAdmin
            ? "admin"
            : isDoctor
                ? "doctor"
                : userEmail
                    ? "patient"
                    : "";

        const storedEmail = isAdmin
            ? adminEmail || userEmail
            : isDoctor
                ? doctorEmail || userEmail
                : userEmail;

        const storedName = isAdmin
            ? localStorage.getItem("adminName") ||
              localStorage.getItem("userName") ||
              "Admin"
            : isDoctor
                ? localStorage.getItem("doctorName") ||
                  localStorage.getItem("userName") ||
                  "Doctor"
                : localStorage.getItem("userName") || "User";

        const storedPhoto = isAdmin
            ? localStorage.getItem("adminProfilePhoto") || ""
            : isDoctor
                ? localStorage.getItem("doctorProfilePhoto") ||
                  localStorage.getItem("profilePhoto") ||
                  ""
                : localStorage.getItem("profilePhoto") || "";

        if (!storedEmail && currentRole !== "admin") {
            setEmail("");
            setName("");
            setProfilePhoto("");
            setRole("");
            setShowDropdown(false);
            return;
        }

        setEmail(storedEmail || "");
        setName(storedName);
        setProfilePhoto(getPhotoUrl(storedPhoto));
        setRole(currentRole);

        // Always refresh the doctor's photo from the backend
        if (currentRole === "doctor" && storedEmail) {
            loadDoctorPhoto(storedEmail);
        }
    }, [loadDoctorPhoto]);

    // Reload user information when the page changes
    useEffect(() => {
        loadUser();
        setShowDropdown(false);
        setShowRoleModal(false);
    }, [location.pathname, loadUser]);

    // Listen for profile updates and authentication changes
    useEffect(() => {
        const handleStorageChange = () => loadUser();

        window.addEventListener("storage", handleStorageChange);
        window.addEventListener("authChanged", handleStorageChange);
        window.addEventListener("profileUpdated", handleStorageChange);

        return () => {
            window.removeEventListener("storage", handleStorageChange);
            window.removeEventListener("authChanged", handleStorageChange);
            window.removeEventListener("profileUpdated", handleStorageChange);
        };
    }, [loadUser]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const isAdmin = role === "admin";
    const isDoctor = role === "doctor";
    const isPatient = role === "patient";
    const isLoggedIn = Boolean(email || isAdmin);

    const logout = () => {
        const keys = [
            "doctorEmail", "doctorName", "doctorProfilePhoto",
            "userEmail", "userName", "profilePhoto",
            "adminEmail", "adminName", "adminProfilePhoto",
            "adminLoggedIn", "adminRole",
            "userRole", "role",
            "token", "jwt", "authToken", "accessToken", "refreshToken"
        ];

        keys.forEach(key => {
            localStorage.removeItem(key);
            sessionStorage.removeItem(key);
        });

        setEmail("");
        setName("");
        setProfilePhoto("");
        setRole("");
        setShowDropdown(false);

        window.dispatchEvent(new Event("authChanged"));

        navigate("/", { replace: true });
    };

    const firstLetter = name
        ? name.charAt(0).toUpperCase()
        : isAdmin ? "A" : isDoctor ? "D" : "U";

    const renderAvatar = (className) => (
        <div className={className}>
            {profilePhoto ? (
                <img
                    src={profilePhoto}
                    alt="Profile"
                    className="navbar-profile-photo"
                    onError={(event) => {
                        event.currentTarget.style.display = "none";
                    }}
                />
            ) : (
                firstLetter
            )}
        </div>
    );

    // Navigate to the selected login page
    const handleRoleSelection = (selectedRole) => {
        setShowRoleModal(false);

        if (selectedRole === "patient") {
            navigate("/login");
        } else if (selectedRole === "doctor") {
            navigate("/doctor-login");
        } else if (selectedRole === "admin") {
            navigate("/admin-login");
        }
    };

    return (
        <nav className="main-navbar">
            <div className="page-container navbar-wrapper">

                <Link to="/" className="logo">
                    <span className="logo-icon">⛨</span>
                    <div>
                        <h2>YourDoctorNow</h2>
                        <small>Smart Healthcare</small>
                    </div>
                </Link>

                <div className="nav-links">
                    <Link
                        to="/"
                        className={location.pathname === "/" ? "nav-item active" : "nav-item"}
                    >
                        <FaHome /> Home
                    </Link>

                    <Link
                        to="/doctors"
                        className={location.pathname === "/doctors" ? "nav-item active" : "nav-item"}
                    >
                        <FaUserMd /> Doctors
                    </Link>

                    <Link
                        to="/contact"
                        className={location.pathname === "/contact" ? "nav-item active" : "nav-item"}
                    >
                        <FaEnvelope /> Contact
                    </Link>

                    <Link
                        to="/about"
                        className={location.pathname === "/about" ? "nav-item active" : "nav-item"}
                    >
                        <FaInfoCircle /> About
                    </Link>
                </div>

                <div className="right-section">
                    {!isLoggedIn ? (
                        <button
                            className="login-btn"
                            onClick={() => setShowRoleModal(true)}
                        >
                            Login / Signup
                        </button>
                    ) : (
                        <>
                            <button
                                className="notification-btn"
                                title="Notifications"
                            >
                                <FaBell />
                            </button>

                            <div className="profile-menu" ref={dropdownRef}>
                                <button
                                    className="profile-button"
                                    onClick={() => setShowDropdown(!showDropdown)}
                                >
                                    {renderAvatar("avatar")}

                                    <div className="profile-text">
                                        <span className="profile-name">
                                            {name || (
                                                isAdmin
                                                    ? "Admin"
                                                    : isDoctor
                                                        ? "Doctor"
                                                        : "User"
                                            )}
                                        </span>

                                        <span className="profile-role">
                                            {isAdmin
                                                ? "Administrator"
                                                : isDoctor
                                                    ? "Doctor"
                                                    : "Patient"}
                                        </span>
                                    </div>

                                    <FaChevronDown
                                        className={showDropdown ? "rotate" : ""}
                                    />
                                </button>

                                {showDropdown && (
                                    <div className="profile-dropdown">
                                        <div className="dropdown-header">
                                            {renderAvatar("dropdown-avatar")}
                                            <h4>{name || "Account"}</h4>
                                            <p>{email || "Administrator"}</p>

                                            <small>
                                                {isAdmin
                                                    ? "Administrator Account"
                                                    : isDoctor
                                                        ? "Doctor Account"
                                                        : "Patient Account"}
                                            </small>
                                        </div>

                                        <div className="dropdown-links">
                                            {isAdmin && (
                                                <>
                                                    <Link
                                                        to="/admin-dashboard"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        <FaTachometerAlt />
                                                        Admin Dashboard
                                                    </Link>

                                                    <Link
                                                        to="/admin-profile"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        <FaUser />
                                                        Admin Profile
                                                    </Link>
                                                </>
                                            )}

                                            {isDoctor && (
                                                <Link
                                                    to="/doctor-dashboard"
                                                    onClick={() => setShowDropdown(false)}
                                                >
                                                    <FaTachometerAlt />
                                                    Doctor Dashboard
                                                </Link>
                                            )}

                                            {isPatient && (
                                                <>
                                                    <Link
                                                        to="/user-dashboard"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        <FaTachometerAlt />
                                                        Dashboard
                                                    </Link>

                                                    <Link
                                                        to="/profile"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        <FaUser />
                                                        My Profile
                                                    </Link>

                                                    <Link
                                                        to="/my-appointments"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        <FaCalendarAlt />
                                                        My Appointments
                                                    </Link>

                                                    <Link
                                                        to="/change-password"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        <FaLock />
                                                        Change Password
                                                    </Link>
                                                </>
                                            )}
                                        </div>

                                        <div className="dropdown-footer">
                                            <button onClick={logout}>
                                                <FaSignOutAlt /> Logout
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ROLE SELECTION MODAL */}
            {showRoleModal && (
                <div
                    className="role-modal-overlay"
                    onClick={() => setShowRoleModal(false)}
                >
                    <div
                        className="role-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            className="role-modal-close"
                            onClick={() => setShowRoleModal(false)}
                        >
                            <FaTimes />
                        </button>

                        <div className="role-modal-icon">⛨</div>

                        <h2>Welcome to YourDoctorNow</h2>
                        <p>Select your account type to continue</p>

                        <div className="role-options">
                            <button
                                className="role-option patient-option"
                                onClick={() => handleRoleSelection("patient")}
                            >
                                <FaUser />
                                <div>
                                    <strong>Patient / User</strong>
                                    <span>Book appointments and manage your healthcare</span>
                                </div>
                            </button>

                            <button
                                className="role-option doctor-option"
                                onClick={() => handleRoleSelection("doctor")}
                            >
                                <FaUserMd />
                                <div>
                                    <strong>Doctor</strong>
                                    <span>Manage appointments and consultations</span>
                                </div>
                            </button>

                            <button
                                className="role-option admin-option"
                                onClick={() => handleRoleSelection("admin")}
                            >
                                <FaLock />
                                <div>
                                    <strong>Administrator</strong>
                                    <span>Manage doctors and platform operations</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}

export default Navbar;
