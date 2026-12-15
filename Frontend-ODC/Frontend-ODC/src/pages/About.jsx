import { Link } from "react-router-dom";

function About() {
    return (
        <div className="container py-5">

            {/* Hero */}

            <div className="text-center mb-5">

                <h1 className="display-4 fw-bold">
                    About YourDoctorNow
                </h1>

                <p
                    className="text-muted mx-auto mt-3"
                    style={{ maxWidth: "700px", fontSize: "18px" }}
                >
                    Making healthcare simple, secure and accessible by
                    connecting patients with trusted doctors through one
                    easy-to-use online platform.
                </p>

            </div>

            <hr className="mb-5" />

            {/* Who We Are */}

            <section className="mb-5">

                <h2 className="fw-bold mb-3">
                    Who We Are
                </h2>

                <p className="text-secondary lh-lg">

                    YourDoctorNow is an online doctor appointment platform
                    developed to simplify healthcare management. Patients can
                    search experienced doctors, book appointments, manage
                    profiles and track appointment status, while doctors and
                    administrators efficiently manage appointments through
                    dedicated dashboards.

                </p>

            </section>

            <hr className="my-5" />

            {/* Mission */}

            <section className="mb-5">

                <h2 className="fw-bold mb-3">
                    Our Mission
                </h2>

                <p className="text-secondary lh-lg">

                    Our mission is to make quality healthcare accessible to
                    everyone by providing a secure, reliable and user-friendly
                    digital platform that connects patients with qualified
                    healthcare professionals.

                </p>

            </section>

            <hr className="my-5" />

            {/* Vision */}

            <section className="mb-5">

                <h2 className="fw-bold mb-3">
                    Our Vision
                </h2>

                <p className="text-secondary lh-lg">

                    We envision becoming one of India's trusted digital
                    healthcare platforms by delivering convenient healthcare
                    services and improving the overall patient experience
                    through technology.

                </p>

            </section>

            <hr className="my-5" />

            {/* Why Choose */}

            <section className="mb-5">

                <h2 className="fw-bold mb-4">
                    Why Choose YourDoctorNow
                </h2>

                <div className="row">

                    <div className="col-md-6 mb-3">

                        <p>✔ Verified & Experienced Doctors</p>

                        <p>✔ Easy Online Appointment Booking</p>

                    </div>

                    <div className="col-md-6 mb-3">

                        <p>✔ Secure Patient Information</p>

                        <p>✔ Fast & Reliable Healthcare Services</p>

                    </div>

                </div>

            </section>

            <hr className="my-5" />

           

            {/* CTA */}

            <div className="text-center">

                <h3 className="fw-bold">
                    Need a Doctor?
                </h3>

                <p className="text-muted">

                    Book an appointment with trusted healthcare professionals
                    in just a few clicks.

                </p>

                <Link
                    to="/book-appointment"
                    className="btn btn-primary px-4 py-2"
                >
                    Book Appointment
                </Link>

            </div>

        </div>
    );
}

export default About;