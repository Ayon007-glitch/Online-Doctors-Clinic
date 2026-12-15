import { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";
import "./DoctorDashboard.css";

function DoctorDashboard() {

    const [dashboard, setDashboard] = useState({});

    const email = localStorage.getItem("doctorEmail");

    useEffect(() => {

        API.get(`/doctors/dashboard/${email}`)
            .then((res) => {
                setDashboard(res.data);
            })
            .catch(() => {
                alert("Unable to load dashboard");
            });

    }, []);

    return (

        <div className="doctor-dashboard-page">

            {/* Header */}

            <div className="doctor-header">

                <div>

                    <h1>Welcome, Dr. {dashboard.doctorName}</h1>

                    <p>{dashboard.specialization}</p>

                </div>

                {/* <div className="doctor-avatar">

                    <i className="fa-solid fa-user-doctor"></i>

                </div> */}

            </div>


            {/* Stats */}

            <div className="row mt-4">

                <div className="col-lg-3 col-md-6 mb-4">

                    <div className="doctor-card total">

                        <i className="fa-solid fa-calendar-days"></i>

                        <h2>{dashboard.totalAppointments}</h2>

                        <span>Total Appointments</span>

                    </div>

                </div>


                <div className="col-lg-3 col-md-6 mb-4">

                    <div className="doctor-card pending">

                        <i className="fa-solid fa-clock"></i>

                        <h2>{dashboard.pendingAppointments}</h2>

                        <span>Pending</span>

                    </div>

                </div>


                <div className="col-lg-3 col-md-6 mb-4">

                    <div className="doctor-card accepted">

                        <i className="fa-solid fa-circle-check"></i>

                        <h2>{dashboard.acceptedAppointments}</h2>

                        <span>Accepted</span>

                    </div>

                </div>


                <div className="col-lg-3 col-md-6 mb-4">

                    <div className="doctor-card rejected">

                        <i className="fa-solid fa-circle-xmark"></i>

                        <h2>{dashboard.rejectedAppointments}</h2>

                        <span>Rejected</span>

                    </div>

                </div>

            </div>


            {/* Quick Actions */}

            <div className="doctor-actions">

                <Link
                    to="/doctor-appointments"
                    className="doctor-action-btn"
                >

                    <i className="fa-solid fa-list"></i>

                    View My Appointments

                </Link>


                <Link
                    to="/doctor-profile"
                    className="doctor-action-btn"
                >

                    <i className="fa-solid fa-user-doctor"></i>

                    My Profile

                </Link>

            </div>

        </div>

    );

}

export default DoctorDashboard;