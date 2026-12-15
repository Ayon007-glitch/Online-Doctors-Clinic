
import { useNavigate } from "react-router-dom";
import "./DoctorCard.css";

function DoctorCard({ doctor }) {
    const navigate = useNavigate();

    const handleBookAppointment = () => {
        const email = localStorage.getItem("userEmail");

        if (email) {
            navigate("/book-appointment", {
                state: { doctor }
            });
        } else {
            alert("Please login first to book an appointment.");

            navigate("/login", {
                state: {
                    redirectTo: "/book-appointment",
                    doctor: doctor
                }
            });
        }
    };

    const firstLetter = doctor.name
        ? doctor.name.charAt(0).toUpperCase()
        : "D";

    return (
        <div className="doctor-card">

            <div className="doctor-card-body">

                <div className="doctor-avatar">
                    {firstLetter}
                </div>

                <span className="doctor-verified">
                    ✓ Verified Specialist
                </span>

                <h3 className="doctor-name">
                    Dr. {doctor.name}
                </h3>

                <p className="doctor-specialization">
                    {doctor.specialization}
                </p>

                <p className="doctor-experience">
                    <span>★</span>
                    {doctor.experience || 0} Years Experience
                </p>

                <button
                    className="doctor-book-btn"
                    onClick={handleBookAppointment}
                >
                    Book Appointment →
                </button>

            </div>

        </div>
    );
}

export default DoctorCard;
