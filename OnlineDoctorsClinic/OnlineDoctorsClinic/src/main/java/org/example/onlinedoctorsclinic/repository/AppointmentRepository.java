package org.example.onlinedoctorsclinic.repository;

import org.example.onlinedoctorsclinic.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    // FIND APPOINTMENTS BY STATUS
    List<Appointment> findByStatus(String status);

    // FIND APPOINTMENTS BY PATIENT EMAIL
    List<Appointment> findByPatientEmail(String patientEmail);

    // FIND APPOINTMENTS BY DOCTOR NAME
    List<Appointment> findByDoctorName(String doctorName);

    // COUNT APPOINTMENTS BY STATUS
    long countByStatus(String status);

    // FIND APPOINTMENTS BY DOCTOR ID
    List<Appointment> findByDoctorId(Long doctorId);

    // FIND APPOINTMENTS BY DOCTOR ID AND DATE
    List<Appointment> findByDoctorIdAndAppointmentDate(
            Long doctorId,
            String appointmentDate
    );

    // FIND OCCUPIED SLOTS FOR A DOCTOR ON A PARTICULAR DATE
    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusIn(
            Long doctorId,
            String appointmentDate,
            List<String> statuses
    );

    // CHECK WHETHER A DOCTOR'S SLOT IS ALREADY BOOKED
    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusIn(
            Long doctorId,
            String appointmentDate,
            String appointmentTime,
            List<String> statuses
    );

    // FIND APPOINTMENT USING RAZORPAY ORDER ID
    Optional<Appointment> findByRazorpayOrderId(String razorpayOrderId);

    // CHECK WHETHER RAZORPAY ORDER ID ALREADY EXISTS
    boolean existsByRazorpayOrderId(String razorpayOrderId);

    // FIND EXPIRED PENDING PAYMENTS
    List<Appointment> findByPaymentStatusAndPaymentExpiresAtBefore(
            String paymentStatus,
            LocalDateTime expiryTime
    );
}