import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaUserPlus
} from "react-icons/fa";

import "./Register.css";
function Register() {
    const [showPassword, setShowPassword] = useState(false); // state 1 - password visibilty
    const [user, setUser] = useState({ // state 2 - patient information (we create a state object called user and An object stores related information as key-value pairs.When the patient types information, React updates this object.)
        name: "",    /* {name: "Rahul",email: "rahul@example.com",phone: "9876543210",password: "example-password"} */
        email: "",
        phone: "",
        password: ""
    });
    const handleChange = (e) => {
        setUser({
            ...user,
            [e.target.name]: e.target.value
        });
    };
    const handleSubmit = async (e) => { // async means this function can perform asynchronous operations.An asynchronous operation may take time to finish, such as communicating with your backend server.
        e.preventDefault(); // Normally, submitting an HTML form can reload the browser page.This statement prevents that default behavior.
        try {  // Here, the code attempts to send registration details to your backend.
            const response = await API.post("/users/register", user); //sends an HTTP POST request. "/users/register" is the endpoint path.user is the request body containing the patient's details.response stores the result returned by the backend.
            alert(response.data.message); // The backend sends a response to the frontend.our code reads the message property from the response's data and displays it in a browser alert.
        }
        catch (error) {
            alert("Registration Failed");
            console.log(error);
        }
    };
    return (
        <section className="login-page">
            <div className="page-container">
                <div className="login-wrapper">
                    {/* LEFT */}
                    <div className="login-left">
                        <span className="login-badge">
                            Create Your Account
                        </span>
                        <h1>
                            Join YourDoctorNow
                        </h1>
                        <p>
                            Register today and book appointments with experienced
                            doctors, manage your medical history and enjoy secure
                            online healthcare from anywhere.
                        </p>
                    </div>
                    {/* RIGHT */}
                    <div className="login-right">
                        <div className="login-card">
                            <div className="login-tabs">
                                <Link to="/login">
                                    <button>
                                        Login
                                    </button>
                                </Link>
                                <Link to="/register">
                                    <button className="active">
                                        Register
                                    </button>
                                </Link>
                            </div>
                            <h2>Create Account</h2>
                            <p className="login-subtitle">
                                Fill in your details to create your account.
                            </p>
                            <form onSubmit={handleSubmit}>
                                <div className="input-group-custom">
                                    <FaUser className="input-icon" />
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Full Name"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="input-group-custom">
                                    <FaEnvelope className="input-icon" />
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Email Address"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="input-group-custom">
                                    <FaPhone className="input-icon" />
                                    <input
                                        type="text"
                                        name="phone"
                                        placeholder="Phone Number"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="input-group-custom">
                                    <FaLock className="input-icon" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Password"
                                        onChange={handleChange}
                                        required
                                    />
                                    <span
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        {
                                            showPassword ?
                                                <FaEyeSlash />
                                                :
                                                <FaEye />
                                        }
                                    </span>
                                </div>
                                <button className="login-btn">
                                    <FaUserPlus />
                                    Create Account
                                </button>
                            </form>
                            <div className="bottom-text">
                                Already have an account?
                                <Link to="/login">
                                    Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
export default Register;