import { Link, useNavigate } from "react-router-dom";
import {
    FaUserMd,
    FaCalendarCheck,
    FaShieldAlt
} from "react-icons/fa";

import "./Hero.css";

function Hero() {

    const navigate = useNavigate();

    const handleBookAppointment = () => {

        const email = localStorage.getItem("userEmail");

        // User is logged in
        if (email) {

            navigate("/doctors");

        }

        // User is not logged in
        else {

            alert("Please login first to book an appointment.");

            navigate("/login", {
                state: {
                    redirectTo: "/doctors"
                }
            });

        }

    };

    return (

        <section className="hero">

            <div className="page-container">

                <div className="row align-items-center gy-5">

                    <div className="col-lg-6">

                        <span className="hero-badge">
                            Trusted Online Healthcare
                        </span>

                        <h1 className="hero-title">
                            Your Health,
                            <br />
                            Our Priority
                        </h1>

                        <p className="hero-text">

                            Book appointments with experienced and verified
                            doctors anytime, anywhere.
                            Fast, secure and hassle-free healthcare
                            at your fingertips.

                        </p>

                        <div className="hero-buttons">

                            <button
                                onClick={handleBookAppointment}
                                className="btn btn-primary btn-lg me-3"
                            >
                                Book Appointment
                            </button>

                            <Link
                                to="/doctors"
                                className="btn btn-outline-primary btn-lg"
                            >
                                Find Doctors
                            </Link>

                        </div>

                        <div className="hero-features">

                            <div>

                                <FaUserMd />

                                <span>Verified Doctors</span>

                            </div>

                            <div>

                                <FaCalendarCheck />

                                <span>Easy Booking</span>

                            </div>

                            <div>

                                <FaShieldAlt />

                                <span>Secure Service</span>

                            </div>

                        </div>

                    </div>

                    <div className="col-lg-6 text-center">

                        <img
                            src="https://img.freepik.com/free-photo/portrait-smiling-male-doctor_171337-1532.jpg"
                            alt="Doctor"
                            className="hero-image"
                        />

                    </div>

                </div>

            </div>

        </section>

    );

}

export default Hero;