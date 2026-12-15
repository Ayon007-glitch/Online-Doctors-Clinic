package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.dto.PatientDashboardDTO;
import org.example.onlinedoctorsclinic.entity.Appointment;
import org.example.onlinedoctorsclinic.entity.Doctor;
import org.example.onlinedoctorsclinic.repository.DoctorRepository;
import org.example.onlinedoctorsclinic.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/appointment")
@CrossOrigin(origins = {"http://localhost:5173", "https://online-doctors-clinic.pages.dev"})
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private DoctorRepository doctorRepository;

    // BOOK APPOINTMENT
    @PostMapping("/book")
    public ResponseEntity<?> bookAppointment(@RequestBody Appointment appointment) {
        Appointment savedAppointment = appointmentService.bookAppointment(appointment);

        if (savedAppointment == null) {
            return ResponseEntity.badRequest().body(
                    new ApiResponse(false,
                            "Doctor not found or selected appointment slot is unavailable",
                            null)
            );
        }

        return ResponseEntity.ok(
                new ApiResponse(true,
                        "Appointment booked successfully! Your appointment is awaiting doctor confirmation.",
                        savedAppointment)
        );
    }

    // SELECT OFFLINE CONSULTATION
    @PostMapping("/{id}/offline")
    public ResponseEntity<?> selectOfflineConsultation(
            @PathVariable Long id,
            @RequestParam String patientEmail) {
        try {
            Appointment appointment = appointmentService.selectOfflineConsultation(id, patientEmail);

            return ResponseEntity.ok(
                    new ApiResponse(true,
                            "Offline consultation selected successfully! Your clinic visit is awaiting doctor confirmation. No online payment is required.",
                            appointment)
            );
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(
                    new ApiResponse(false, e.getMessage(), null)
            );
        }
    }

    // PREPARE ONLINE CONSULTATION
    @PostMapping("/{id}/online")
    public ResponseEntity<?> prepareOnlineConsultation(
            @PathVariable Long id,
            @RequestParam String patientEmail) {
        try {
            Appointment appointment = appointmentService.prepareOnlineConsultation(id, patientEmail);

            return ResponseEntity.ok(
                    new ApiResponse(true,
                            "Online consultation selected. Proceed to payment. Doctor confirmation is still pending.",
                            appointment)
            );
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(
                    new ApiResponse(false, e.getMessage(), null)
            );
        }
    }

    // CREATE RAZORPAY TEST MODE ORDER
    @PostMapping("/{id}/payment/order")
    public ResponseEntity<?> createRazorpayOrder(
            @PathVariable Long id,
            @RequestParam String patientEmail) {
        try {
            Map<String, Object> orderDetails =
                    appointmentService.createRazorpayOrder(id, patientEmail);

            return ResponseEntity.ok(
                    new ApiResponse(true,
                            "Razorpay order created successfully. Proceed with payment.",
                            orderDetails)
            );
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(
                    new ApiResponse(false, e.getMessage(), null)
            );
        }
    }

    // VERIFY RAZORPAY PAYMENT
    @PostMapping("/{id}/payment/verify")
    public ResponseEntity<?> verifyRazorpayPayment(
            @PathVariable Long id,
            @RequestParam String patientEmail,
            @RequestParam String razorpayOrderId,
            @RequestParam String razorpayPaymentId,
            @RequestParam String razorpaySignature) {
        try {
            Appointment appointment = appointmentService.verifyRazorpayPayment(
                    id,
                    patientEmail,
                    razorpayOrderId,
                    razorpayPaymentId,
                    razorpaySignature
            );

            return ResponseEntity.ok(
                    new ApiResponse(true,
                            "Payment verified successfully! Your appointment is awaiting doctor confirmation.",
                            appointment)
            );
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(
                    new ApiResponse(false, e.getMessage(), null)
            );
        }
    }

    // GET AVAILABLE DATES FOR THE NEXT 30 DAYS
    @GetMapping("/available-dates/{doctorId}")
    public ResponseEntity<?> getAvailableDates(@PathVariable Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId).orElse(null);

        if (doctor == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(appointmentService.getAvailableDates(doctorId));
    }

    // GET AVAILABLE APPOINTMENT SLOTS
    @GetMapping("/available-slots/{doctorId}/{date}")
    public ResponseEntity<?> getAvailableSlots(
            @PathVariable Long doctorId,
            @PathVariable String date) {
        return ResponseEntity.ok(appointmentService.getAvailableSlots(doctorId, date));
    }

    // GET DOCTOR DETAILS FOR BOOKING AND CONSULTATION
    @GetMapping("/doctor-details/{doctorId}")
    public ResponseEntity<?> getDoctorDetails(@PathVariable Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId).orElse(null);

        if (doctor == null) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> details = new LinkedHashMap<>();

        details.put("id", doctor.getId());
        details.put("name", doctor.getName());
        details.put("specialization", doctor.getSpecialization());

        // CLINIC INFORMATION
        details.put("clinicName", doctor.getClinicName());
        details.put("clinicType", doctor.getClinicType());
        details.put("address", doctor.getAddress());
        details.put("city", doctor.getCity());
        details.put("state", doctor.getState());
        details.put("pincode", doctor.getPincode());
        details.put("clinicPhone", doctor.getClinicPhone());

        // DOCTOR AVAILABILITY
        details.put("openingTime", doctor.getOpeningTime());
        details.put("closingTime", doctor.getClosingTime());
        details.put("availableDays", doctor.getAvailableDays());

        details.put("appointmentDuration",
                doctor.getAppointmentDuration() != null
                        ? doctor.getAppointmentDuration()
                        : 30);

        // CONSULTATION FEES
        details.put("onlineFee", doctor.getOnlineFee());
        details.put("offlineFee", doctor.getOfflineFee());

        details.put("onlineAvailable",
                Boolean.TRUE.equals(doctor.getOnlineAvailable()));

        details.put("offlineAvailable",
                Boolean.TRUE.equals(doctor.getOfflineAvailable()));

        return ResponseEntity.ok(details);
    }

    // GET PENDING APPOINTMENTS
    @GetMapping("/pending")
    public List<Appointment> getPendingAppointments() {
        return appointmentService.getPendingAppointments();
    }

    // ACCEPT APPOINTMENT
    @PutMapping("/accept/{id}")
    public Appointment acceptAppointment(@PathVariable Long id) {
        return appointmentService.acceptAppointment(id);
    }

    // REJECT APPOINTMENT
    @PutMapping("/reject/{id}")
    public Appointment rejectAppointment(@PathVariable Long id) {
        return appointmentService.rejectAppointment(id);
    }

    // GET PATIENT APPOINTMENTS
    @GetMapping("/patient/{email}")
    public List<Appointment> getPatientAppointments(@PathVariable String email) {
        return appointmentService.getAppointmentsByPatient(email);
    }

    // GET DOCTOR APPOINTMENTS
    @GetMapping("/doctor/{doctorName}")
    public List<Appointment> getDoctorAppointments(@PathVariable String doctorName) {
        return appointmentService.getDoctorAppointments(doctorName);
    }

    // CANCEL APPOINTMENT
    @PutMapping("/cancel/{id}")
    public ApiResponse cancelAppointment(@PathVariable Long id) {
        return appointmentService.cancelAppointment(id);
    }

    // PATIENT DASHBOARD
    @GetMapping("/dashboard/{email}")
    public PatientDashboardDTO getPatientDashboard(@PathVariable String email) {
        return appointmentService.getPatientDashboard(email);
    }
}
