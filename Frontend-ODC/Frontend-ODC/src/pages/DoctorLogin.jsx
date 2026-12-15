
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import {
    FaEnvelope,
    FaLock,
    FaUserMd
} from "react-icons/fa";
import "./DoctorLogin.css";

function DoctorLogin() {
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setDoctor({
            ...doctor,
            [e.target.name]: e.target.value
        });
    };

    const loginDoctor = async (e) => {
        e.preventDefault();

        try {
            const res = await API.post("/doctors/login", doctor);
            console.log("Doctor Login Response:", res.data);

            if (res.data.success) {
                localStorage.setItem("doctorEmail", res.data.data.email);
                localStorage.setItem("doctorName", res.data.data.name || "");
                localStorage.setItem("doctorProfilePhoto", res.data.data.profilePhoto || "");
                localStorage.setItem("userRole", "doctor");
                localStorage.removeItem("role");
                localStorage.removeItem("userEmail");
                localStorage.removeItem("userName");
                alert(res.data.message);
                navigate("/doctor-dashboard");
            } else {
                alert(res.data.message || "Invalid Email or Password");
            }
        } catch (error) {
            console.error("Doctor Login Error:", error);
            console.error("Backend Response:", error.response?.data);
            console.error("HTTP Status:", error.response?.status);
            alert(
                error.response?.data?.message ||
                "Login Failed. Check backend console."
            );
        }
    };

    return (
        <section className="doctor-login-page">
            <div className="doctor-login-container">
                <div className="row g-0">
                    <div className="col-lg-6">
                        <div className="doctor-login-left">
                            <h1>Welcome Doctor</h1>
                            <p>
                                Login to manage appointments,
                                update availability, view patients
                                and grow your online practice.
                            </p>
                        </div>
                    </div>
                    <div className="col-lg-6">
                        <div className="doctor-login-right">
                            <h2>Doctor Login</h2>
                            <p>Sign in to your professional account.</p>
                            <form onSubmit={loginDoctor}>
                                <div className="input-box">
                                    <FaEnvelope />
                                    <input
                                        type="email"
                                        placeholder="Email Address"
                                        name="email"
                                        value={doctor.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="input-box">
                                    <FaLock />
                                    <input
                                        type="password"
                                        placeholder="Password"
                                        name="password"
                                        value={doctor.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <button
                                    className="doctor-login-btn"
                                    type="submit"
                                >
                                    <FaUserMd style={{ marginRight: 8 }} />
                                    Login
                                </button>
                            </form>
                            <div className="login-links">
                                New Doctor?{" "}
                                <Link to="/doctor-apply">
                                    Apply Here
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default DoctorLogin;
