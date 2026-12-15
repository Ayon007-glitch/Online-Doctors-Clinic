import { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";

import {
    FaUsers,
    FaUserMd,
    FaClock,
    FaCalendarCheck,
    FaUserCheck,
    FaEnvelopeOpenText
} from "react-icons/fa";

import "./AdminDashboard.css";

function AdminDashboard() {

    const [dashboard, setDashboard] = useState({});

    useEffect(() => {

        API.get("/admin/dashboard")
            .then(res => setDashboard(res.data))
            .catch(() => alert("Unable to load dashboard"));

    }, []);

    return (

        <div className="admin-dashboard">

            <div className="container">

                <div className="dashboard-header">

                    <h1>Admin Dashboard</h1>

                    <p>
                        Welcome back! Manage doctors, users and appointments efficiently.
                    </p>

                </div>

                <div className="row g-4">

                    <div className="col-lg-3 col-md-6">

                        <div className="dashboard-card">

                            <FaUsers className="dashboard-icon"/>

                            <h2>{dashboard.totalUsers}</h2>

                            <span>Total Users</span>

                        </div>

                    </div>

                    <div className="col-lg-3 col-md-6">

                        <div className="dashboard-card">

                            <FaUserMd className="dashboard-icon"/>

                            <h2>{dashboard.totalDoctors}</h2>

                            <span>Total Doctors</span>

                        </div>

                    </div>

                    <div className="col-lg-3 col-md-6">

                        <div className="dashboard-card">

                            <FaClock className="dashboard-icon"/>

                            <h2>{dashboard.pendingDoctorRequests}</h2>

                            <span>Pending Requests</span>

                        </div>

                    </div>

                    <div className="col-lg-3 col-md-6">

                        <div className="dashboard-card">

                            <FaCalendarCheck className="dashboard-icon"/>

                            <h2>{dashboard.totalAppointments}</h2>

                            <span>Appointments</span>

                        </div>

                    </div>

                </div>

                <div className="quick-actions">

                    <h3>Quick Actions</h3>

                    <div className="row g-4">

                        <div className="col-md-6">

                            <Link
                                to="/pending-doctors"
                                className="action-card"
                            >

                                <FaUserCheck className="action-icon"/>

                                <div>

                                    <h5>Approve Doctors</h5>

                                    <p>
                                        Review and approve doctor registration requests.
                                    </p>

                                </div>

                            </Link>

                        </div>

                        <div className="col-md-6">

                            <Link
                                to="/contact-messages"
                                className="action-card"
                            >

                                <FaEnvelopeOpenText className="action-icon"/>

                                <div>

                                    <h5>Contact Queries</h5>

                                    <p>
                                        Read messages sent by users from the contact page.
                                    </p>

                                </div>

                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default AdminDashboard;