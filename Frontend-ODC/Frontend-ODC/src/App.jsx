import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import UserDashboard from "./pages/UserDashboard";
import Profile from "./pages/Profile";
import UpdateProfile from "./pages/UpdateProfile";
import ChangePassword from "./pages/ChangePassword";
import BookAppointment from "./pages/BookAppointment";
import MyAppointments from "./pages/MyAppointments";
import ChooseConsultation from "./pages/ChooseConsultation";

import DoctorApply from "./pages/DoctorApply";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorProfile from "./pages/DoctorProfile";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PendingDoctors from "./pages/PendingDoctors";
import ContactMessages from "./pages/ContactMessages";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Doctors from "./pages/Doctors";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/doctors" element={<Doctors />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* USER */}
                <Route path="/user-dashboard" element={<UserDashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/update-profile" element={<UpdateProfile />} />
                <Route path="/change-password" element={<ChangePassword />} />
                <Route path="/book-appointment" element={<BookAppointment />} />
                <Route path="/my-appointments" element={<MyAppointments />} />
                <Route path="/choose-consultation/:appointmentId" element={<ChooseConsultation />} />

                {/* DOCTOR */}
                <Route path="/doctor-apply" element={<DoctorApply />} />
                <Route path="/doctor-login" element={<DoctorLogin />} />
                <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
                <Route path="/doctor-profile" element={<DoctorProfile />} />
                <Route path="/doctor-appointments" element={<DoctorAppointments />} />

                {/* ADMIN */}
                <Route path="/admin-login" element={<AdminLogin />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/pending-doctors" element={<PendingDoctors />} />
                <Route path="/contact-messages" element={<ContactMessages />} />
            </Routes>
            <Footer />
        </BrowserRouter>
    );
}

export default App;