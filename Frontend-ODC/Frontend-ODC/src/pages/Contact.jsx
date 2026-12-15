import { useState } from "react";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import API from "../services/api";

function Contact() {

    const [contact, setContact] = useState({

        name: "",
        email: "",
        subject: "",
        message: ""

    });

    const handleChange = (e) => {

        setContact({

            ...contact,

            [e.target.name]: e.target.value

        });

    };

    const sendMessage = async (e) => {

        e.preventDefault();

        try {

            await API.post("/contact", contact);

            alert("Message Sent Successfully");

            setContact({

                name: "",
                email: "",
                subject: "",
                message: ""

            });

        } catch {

            alert("Unable to Send Message");

        }

    };

    return (

        <div className="container mt-5 mb-5" style={{ maxWidth: "900px" }}>

            <div className="text-center mb-5">

                <h2 className="fw-bold">
                    Contact Us
                </h2>

                <p className="text-muted">
                    We'd love to hear from you. Feel free to reach out anytime.
                </p>

            </div>

            <div className="row">

                {/* Contact Information */}

                <div className="col-md-5 mb-4">

                    <h4 className="mb-4">
                        Get in Touch
                    </h4>

                    <p className="mb-4 text-muted">
                        Have questions about booking appointments or becoming a doctor on our platform?
                        Contact us using the information below.
                    </p>

                    <p>
                        <FaPhoneAlt className="me-2 text-primary" />
                        +91 98765 43210
                    </p>

                    <p>
                        <FaEnvelope className="me-2 text-primary" />
                        support@yourdoctornow.com
                    </p>

                    <p>
                        <FaMapMarkerAlt className="me-2 text-primary" />
                        Kolkata, West Bengal, India
                    </p>

                </div>

                {/* Contact Form */}

                <div className="col-md-7">

                    <form onSubmit={sendMessage}>

                        <div className="mb-3">

                            <label className="form-label">
                                Full Name
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter your name"
                                name="name"
                                value={contact.name}
                                onChange={handleChange}
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Email
                            </label>

                            <input
                                type="email"
                                className="form-control"
                                placeholder="Enter your email"
                                name="email"
                                value={contact.email}
                                onChange={handleChange}
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Subject
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Subject"
                                name="subject"
                                value={contact.subject}
                                onChange={handleChange}
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Message
                            </label>

                            <textarea
                                rows="5"
                                className="form-control"
                                placeholder="Write your message..."
                                name="message"
                                value={contact.message}
                                onChange={handleChange}
                            ></textarea>

                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary px-4"
                        >
                            Send Message
                        </button>

                    </form>

                </div>

            </div>

        </div>

    );

}

export default Contact;