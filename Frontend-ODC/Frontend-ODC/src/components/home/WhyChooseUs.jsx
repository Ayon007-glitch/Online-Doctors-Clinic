import {
    FaUserMd,
    FaClock,
    FaShieldAlt,
    FaLaptopMedical,
    FaHospital,
    FaHeadset
} from "react-icons/fa";

import "./WhyChooseUs.css";

function WhyChooseUs() {

    const features = [
        {
            icon: <FaUserMd />,
            title: "Verified Doctors",
            description: "Consult experienced and certified medical professionals from various specialties."
        },
        {
            icon: <FaClock />,
            title: "24/7 Availability",
            description: "Book appointments anytime, anywhere without waiting in long hospital queues."
        },
        {
            icon: <FaShieldAlt />,
            title: "Secure & Private",
            description: "Your personal information and medical records remain completely secure."
        },
        {
            icon: <FaLaptopMedical />,
            title: "Easy Online Booking",
            description: "Schedule appointments in just a few clicks using our simple booking system."
        },
        {
            icon: <FaHospital />,
            title: "Multiple Specializations",
            description: "Choose from specialists including cardiologists, neurologists, dentists and more."
        },
        {
            icon: <FaHeadset />,
            title: "Patient Support",
            description: "Our dedicated support team is always ready to assist you whenever needed."
        }
    ];

    return (

        <section className="why-section">

            <div className="page-container">

                <div className="text-center mb-5">

                    <h2 className="why-title">
                        Why Choose YourDoctorNow?
                    </h2>

                    <p className="why-subtitle">
                        We make healthcare simple, secure and accessible for everyone.
                    </p>

                </div>

                <div className="row">

                    {features.map((feature, index) => (

                        <div
                            className="col-lg-4 col-md-6 mb-4"
                            key={index}
                        >

                            <div className="why-card">

                                <div className="why-icon">

                                    {feature.icon}

                                </div>

                                <h4>

                                    {feature.title}

                                </h4>

                                <p>

                                    {feature.description}

                                </p>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </section>

    );

}

export default WhyChooseUs;