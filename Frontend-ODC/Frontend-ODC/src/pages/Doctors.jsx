
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import DoctorCard from "../components/common/DoctorCard";
import "./Doctors.css";

function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await API.get("/doctors/all");

            setDoctors(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to load doctors:", err);
            setError("Unable to load doctors. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const specializations = [
        ...new Set(
            doctors
                .map((doctor) => doctor.specialization)
                .filter(Boolean)
        )
    ];

    const filteredDoctors = doctors.filter((doctor) => {
        const matchesSearch = (doctor.name || "")
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesSpecialization =
            !specialization ||
            doctor.specialization === specialization;

        return matchesSearch && matchesSpecialization;
    });

    return (
        <div className="doctors-page">

            {/* HERO SECTION */}
            <section className="doctors-hero">
                <div className="doctors-hero-content">

                    <span className="doctors-badge">
                        Trusted Healthcare
                    </span>

                    <h1>
                        Find the Right Doctor
                        <span> for Your Health</span>
                    </h1>

                    <p>
                        Connect with experienced healthcare professionals
                        and book your appointment with ease.
                        Quality healthcare is just a click away.
                    </p>

                    <a href="#doctor-list" className="doctors-hero-btn">
                        Find a Doctor →
                    </a>

                    <div className="doctors-benefits">
                        <span>✓ Expert Doctors</span>
                        <span>✓ Easy Booking</span>
                        <span>✓ Patient Focused</span>
                    </div>

                </div>
            </section>

            {/* DOCTOR SEARCH SECTION */}
            <section className="doctors-search-section" id="doctor-list">

                <div className="doctors-section-heading">
                    <span className="doctors-subtitle">
                        OUR MEDICAL PROFESSIONALS
                    </span>

                    <h2>Meet Our Expert Doctors</h2>

                    <p>
                        Choose the right specialist for your healthcare needs.
                    </p>
                </div>

                {/* SEARCH FILTERS */}
                <div className="doctors-search-box">

                    <div className="doctors-input-group">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search doctor by name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                    >
                        <option value="">All Specializations</option>

                        {specializations.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    {(search || specialization) && (
                        <button
                            className="doctors-clear-btn"
                            onClick={() => {
                                setSearch("");
                                setSpecialization("");
                            }}
                        >
                            Clear
                        </button>
                    )}

                </div>

                {/* RESULTS COUNT */}
                <div className="doctors-results-info">
                    <span>
                        {loading
                            ? "Loading doctors..."
                            : `${filteredDoctors.length} doctor(s) found`}
                    </span>
                </div>

                {/* DOCTORS GRID */}
                <div className="doctors-grid">

                    {loading ? (
                        <div className="doctors-empty">
                            Loading available doctors...
                        </div>
                    ) : error ? (
                        <div className="doctors-empty">
                            <h3>Something went wrong</h3>
                            <p>{error}</p>
                            <button onClick={loadDoctors}>
                                Try Again
                            </button>
                        </div>
                    ) : filteredDoctors.length > 0 ? (
                        filteredDoctors.map((doctor) => (
                            <DoctorCard
                                key={doctor.id}
                                doctor={doctor}
                            />
                        ))
                    ) : (
                        <div className="doctors-empty">
                            <h3>No doctors found</h3>
                            <p>
                                Try changing your search or specialization.
                            </p>

                            <button
                                onClick={() => {
                                    setSearch("");
                                    setSpecialization("");
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}

                </div>

            </section>

            {/* JOIN DOCTOR SECTION */}
            <section className="doctors-join-section">

                <div className="doctors-join-content">

                    <span className="doctors-join-badge">
                        Healthcare Professionals
                    </span>

                    <h2>Join Our Medical Team</h2>

                    <p>
                        Become a verified doctor on YourDoctorNow
                        and help patients access quality healthcare.
                    </p>

                    <Link
                        to="/doctor-apply"
                        className="doctors-join-btn"
                    >
                        Apply as a Doctor →
                    </Link>

                </div>

            </section>

        </div>
    );
}

export default Doctors;
