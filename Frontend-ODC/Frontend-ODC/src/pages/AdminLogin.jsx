
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaUserShield,
    FaUser,
    FaLock,
    FaShieldAlt
} from "react-icons/fa";
import "./AdminLogin.css";

function AdminLogin() {
    const navigate = useNavigate();

    const [admin, setAdmin] = useState({
        username: "",
        password: ""
    });

    const handleChange = (e) => {
        setAdmin({
            ...admin,
            [e.target.name]: e.target.value
        });
    };

    const login = (e) => {
        e.preventDefault();

        if (
            admin.username === "Rajanya04" &&
            admin.password === "02004"
        ) {
            // Save admin login information
            localStorage.setItem("admin", "true");
            localStorage.setItem("adminLoggedIn", "true");
            localStorage.setItem("adminRole", "admin");
            localStorage.setItem("adminName", admin.username);

            // Notify Navbar that admin has logged in
            window.dispatchEvent(new Event("authChanged"));

            // Open admin dashboard
            navigate("/admin-dashboard", { replace: true });
        } else {
            alert("Invalid Admin Credentials");
        }
    };

    return (
        <div className="admin-login-page">
            <div className="admin-card">
                <h2>Admin Login</h2>
                <p>
                    Sign in to continue to the control panel.
                </p>

                <form onSubmit={login}>
                    <div className="admin-input">
                        <FaUser />
                        <input
                            type="text"
                            name="username"
                            placeholder="Username"
                            value={admin.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-input">
                        <FaLock />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={admin.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="admin-btn">
                        <FaUserShield className="me-2" />
                        Login
                    </button>
                </form>

                <div className="admin-note">
                    <FaShieldAlt className="me-2" />
                    Secure Administrator Access
                </div>
            </div>
        </div>
    );
}

export default AdminLogin;
