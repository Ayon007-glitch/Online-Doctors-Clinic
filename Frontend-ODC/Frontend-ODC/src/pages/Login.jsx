
import { useState } from "react";
import API from "../services/api";
import { useNavigate, Link } from "react-router-dom";

import {
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaHeartbeat
} from "react-icons/fa";

import "./Login.css";

function Login() {

    const navigate = useNavigate();

    const [loginData, setLoginData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(true);
    const [loading, setLoading] = useState(false);

    // Handle input changes
    const handleChange = (e) => {

        setLoginData({
            ...loginData,
            [e.target.name]: e.target.value
        });

    };

    // Handle patient login
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        try {

            setLoading(true);

            const response = await API.post(
                "/users/login",
                loginData
            );

            if (response.data.success) {

                const user = response.data.data;

                // Remove previous doctor login information
                localStorage.removeItem("doctorEmail");
                localStorage.removeItem("doctorName");
                localStorage.removeItem("doctorProfilePhoto");

                // Store patient information
                localStorage.setItem(
                    "userEmail",
                    user.email
                );

                localStorage.setItem(
                    "userName",
                    user.name
                );

                // Identify account as patient
                localStorage.setItem(
                    "userRole",
                    "patient"
                );

                // Clear old role value
                localStorage.removeItem("role");

                // Navigate to patient dashboard
                alert(response.data.message || "Login Successful!");

                navigate("/user-dashboard", {
                    replace: true
                });

            } else {

                alert(response.data.message || "Invalid email or password!");

            }

        } catch (error) {

            console.error("Login Error:", error);

            alert(
                error.response?.data?.message ||
                "Login Failed. Please check your email and password."
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="login-page">

            <div className="page-container">

                <div className="login-wrapper">

                    {/* LEFT SIDE */}

                    <div className="login-left">

                        <span className="login-badge">
                            Welcome Back 👋
                        </span>

                        <h1>
                            Your Health,
                            <br />
                            Our Priority
                        </h1>

                        <p>
                            Login to book appointments, manage your profile,
                            track appointment history and connect with verified
                            healthcare professionals anytime.
                        </p>

                    </div>

                    {/* RIGHT SIDE */}

                    <div className="login-right">

                        <div className="login-card">

                            <div className="login-tabs">

                                <button
                                    type="button"
                                    className="active"
                                >
                                    Login
                                </button>

                                <Link to="/register">

                                    <button type="button">
                                        Register
                                    </button>

                                </Link>

                            </div>

                            <h2>
                                Patient Login
                            </h2>

                            <p className="login-subtitle">
                                Login to continue to YourDoctorNow
                            </p>

                            <form onSubmit={handleSubmit}>

                                {/* EMAIL */}

                                <div className="input-group-custom">

                                    <FaEnvelope className="input-icon" />

                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Email Address"
                                        value={loginData.email}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                {/* PASSWORD */}

                                <div className="input-group-custom">

                                    <FaLock className="input-icon" />

                                    <input
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="password"
                                        placeholder="Password"
                                        value={loginData.password}
                                        onChange={handleChange}
                                        required
                                    />

                                    <span
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >

                                        {showPassword
                                            ? <FaEyeSlash />
                                            : <FaEye />
                                        }

                                    </span>

                                </div>

                                {/* LOGIN OPTIONS */}

                                <div className="login-options">

                                    <label>

                                        <input
                                            type="checkbox"
                                            checked={remember}
                                            onChange={() =>
                                                setRemember(!remember)
                                            }
                                        />

                                        Remember Me

                                    </label>

                                    <Link to="/forgot-password">
                                        Forgot Password?
                                    </Link>

                                </div>

                                {/* LOGIN BUTTON */}

                                <button
                                    type="submit"
                                    className="login-btn"
                                    disabled={loading}
                                >

                                    <FaHeartbeat />

                                    {loading
                                        ? "Logging in..."
                                        : "Login"
                                    }

                                </button>

                            </form>

                            {/* REGISTER LINK */}

                            <div className="bottom-text">

                                Don't have an account?

                                <Link to="/register">
                                    Register Now
                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default Login;
