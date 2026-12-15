import { Link } from "react-router-dom";
import {
    FaUser,
    FaUserMd,
    FaUserShield
} from "react-icons/fa";

import "./UserPortal.css";

function UserPortal() {

    return (

        <section className="portal">

            <div className="page-container">

                <div className="text-center mb-5">

                    <h2 className="portal-title">
                        Access Your Portal
                    </h2>

                    <p className="portal-subtitle">
                        Choose your role to continue.
                    </p>

                </div>

                <div className="row g-4">

                    {/* Patient */}

                    <div className="col-lg-4">

                        <div className="portal-card">

                            <FaUser className="portal-icon patient"/>

                            <h3>Patient</h3>

                            <p>

                                Register yourself and book appointments with verified doctors.

                            </p>

                            <Link
                                to="/register"
                                className="btn btn-primary w-100 mb-2"
                            >
                                Register
                            </Link>

                            <Link
                                to="/login"
                                className="btn btn-outline-primary w-100"
                            >
                                Patient Login
                            </Link>

                        </div>

                    </div>

                    {/* Doctor */}

                    <div className="col-lg-4">

                        <div className="portal-card">

                            <FaUserMd className="portal-icon doctor"/>

                            <h3>Doctor</h3>

                            <p>

                                Existing doctors can login. New doctors can apply.

                            </p>

                            <Link
                                to="/doctor-login"
                                className="btn btn-success w-100 mb-2"
                            >
                                Doctor Login
                            </Link>

                            <Link
                                to="/doctor-apply"
                                className="btn btn-outline-success w-100"
                            >
                                Apply as Doctor
                            </Link>

                        </div>

                    </div>

                    {/* Admin */}

                    <div className="col-lg-4">

                        <div className="portal-card">

                            <FaUserShield className="portal-icon admin"/>

                            <h3>Administrator</h3>

                            <p>

                                Manage doctors, users and appointments securely.

                            </p>

                            <Link
                                to="/admin-login"
                                className="btn btn-dark w-100"
                            >
                                Admin Login
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </section>

    );

}

export default UserPortal;