import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";
import "./UserDashboard.css";

function UserDashboard() {

    const navigate = useNavigate();

    const email = localStorage.getItem("userEmail");

    const [user, setUser] = useState({
        name: "",
        email: ""
    });

    useEffect(() => {

        if (email) {

            API.get(`/users/profile/${email}`)
                .then((res) => {

                    setUser(res.data);

                })
                .catch((err) => {

                    console.error("Error fetching user profile:", err);

                });

        }

    }, [email]);

    const logout = () => {

        localStorage.removeItem("userEmail");

        navigate("/login");

    };

    return (

        <div className="patient-dashboard">

            {/* Hero Section */}

            <section className="patient-hero">

                <div className="hero-content">

                    <div>

                        <h1>
                            Welcome ,
                            <span className="user-name">
                                {" "}{user.name}
                            </span>{" "}
                            
                        </h1>

                        <div className="patient-email">
                            {email}
                        </div>

                        <p>
                            Manage your appointments, profile and healthcare
                            services from one place.
                        </p>

                    </div>

                    <button
                        className="logout-btn"
                        onClick={logout}
                    >
                        <i className="fa-solid fa-right-from-bracket"></i>
                        Logout
                    </button>

                </div>

            </section>

            {/* Quick Actions */}

            <section className="quick-actions">

                <h2>Quick Actions</h2>

                <p>
                    Everything you need is just one click away.
                </p>

                <div className="dashboard-grid">

                    <Link
                        to="/profile"
                        className="dashboard-card"
                    >
                        <i className="fa-solid fa-user card-icon"></i>

                        <h4>View Profile</h4>

                    </Link>

                    <Link
                        to="/update-profile"
                        className="dashboard-card"
                    >
                        <i className="fa-solid fa-user-pen card-icon"></i>

                        <h4>Update Profile</h4>

                    </Link>

                    <Link
                        to="/change-password"
                        className="dashboard-card"
                    >
                        <i className="fa-solid fa-lock card-icon"></i>

                        <h4>Change Password</h4>

                    </Link>

                    <Link
                        to="/book-appointment"
                        className="dashboard-card"
                    >
                        <i className="fa-solid fa-calendar-plus card-icon"></i>

                        <h4>Book Appointment</h4>

                    </Link>

                    <Link
                        to="/my-appointments"
                        className="dashboard-card"
                    >
                        <i className="fa-solid fa-notes-medical card-icon"></i>

                        <h4>My Appointments</h4>

                    </Link>

                </div>

            </section>

        </div>

    );

}

export default UserDashboard;