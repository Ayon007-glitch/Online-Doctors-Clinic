import {
    FaUserMd,
    FaHospitalUser,
    FaCalendarCheck,
    FaSmile
} from "react-icons/fa";

import "./Statistics.css";

function Statistics() {

    return (

        <section className="statistics">

            <div className="page-container">

                <div className="row text-center">

                    <div className="col-lg-3 col-md-6 mb-4">

                        <div className="stat-card">

                            <FaHospitalUser className="stat-icon" />

                            <h2>10,000+</h2>

                            <p>Happy Patients</p>

                        </div>

                    </div>

                    <div className="col-lg-3 col-md-6 mb-4">

                        <div className="stat-card">

                            <FaUserMd className="stat-icon" />

                            <h2>500+</h2>

                            <p>Verified Doctors</p>

                        </div>

                    </div>

                    <div className="col-lg-3 col-md-6 mb-4">

                        <div className="stat-card">

                            <FaCalendarCheck className="stat-icon" />

                            <h2>25,000+</h2>

                            <p>Appointments</p>

                        </div>

                    </div>

                    <div className="col-lg-3 col-md-6 mb-4">

                        <div className="stat-card">

                            <FaSmile className="stat-icon" />

                            <h2>99%</h2>

                            <p>Patient Satisfaction</p>

                        </div>

                    </div>

                </div>

            </div>

        </section>

    );

}

export default Statistics;