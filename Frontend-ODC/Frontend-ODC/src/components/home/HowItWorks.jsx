import {
    FaUserPlus,
    FaSearch,
    FaCalendarCheck,
    FaVideo
} from "react-icons/fa";

import "./HowItWorks.css";

function HowItWorks() {

    const steps = [

        {
            icon: <FaUserPlus />,
            title: "Create Account",
            text: "Register securely in less than a minute."
        },

        {
            icon: <FaSearch />,
            title: "Find a Doctor",
            text: "Browse experienced specialists across multiple departments."
        },

        {
            icon: <FaCalendarCheck />,
            title: "Book Appointment",
            text: "Choose your preferred doctor, date and time."
        },

        {
            icon: <FaVideo />,
            title: "Consult Easily",
            text: "Visit the clinic or connect online for your consultation."
        }

    ];

    return (

        <section className="how-section">

            <div className="page-container">

                <div className="text-center mb-5">

                    <span className="section-badge">

                        HOW IT WORKS

                    </span>

                    <h2 className="section-title">

                        Get Healthcare in 4 Simple Steps

                    </h2>

                    <p className="section-subtitle">

                        Fast, secure and convenient healthcare designed for everyone.

                    </p>

                </div>

                <div className="row">

                    {steps.map((step, index) => (

                        <div
                            className="col-lg-3 col-md-6 mb-4"
                            key={index}
                        >

                            <div className="step-card">

                                <div className="step-number">

                                    {index + 1}

                                </div>

                                <div className="step-icon">

                                    {step.icon}

                                </div>

                                <h4>

                                    {step.title}

                                </h4>

                                <p>

                                    {step.text}

                                </p>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </section>

    );

}

export default HowItWorks;