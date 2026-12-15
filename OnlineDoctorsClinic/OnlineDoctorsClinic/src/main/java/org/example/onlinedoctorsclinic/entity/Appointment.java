package org.example.onlinedoctorsclinic.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Patient Information
    private String patientName;
    private String patientEmail;
    private String patientPhone;
    // Doctor Information
    private Long doctorId;
    private String doctorName;
    private String specialization;
    private String clinicPhone;

    // Appointment Schedule
    private String appointmentDate;
    private String appointmentTime;

    // Consultation Information
    private String consultationType; // ONLINE or OFFLINE
    @Column(length = 1000)
    private String meetingLink;
    private String meetingRoomId;

    // Appointment Status
    private String status = "PENDING";

    // Payment Information
    private String paymentStatus = "NOT_INITIATED";
    @Column(precision = 10, scale = 2)
    private BigDecimal paymentAmount;
    private String paymentMethod;
    private String paymentProvider = "RAZORPAY";
    private String razorpayOrderId;
    private String paymentTransactionId;
    @Column(length = 500)
    private String paymentSignature;
    private LocalDateTime paymentDate;
    private LocalDateTime paymentExpiresAt;
    @Column(length = 1000)
    private String paymentFailureReason;

    // Record Creation and Update Information
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    public void initializeDefaults() {
        if (status == null || status.isBlank()) {
            status = "PENDING";
        }
        if (paymentStatus == null || paymentStatus.isBlank()) {
            paymentStatus = "NOT_INITIATED";
        }
        if (paymentProvider == null || paymentProvider.isBlank()) {
            paymentProvider = "RAZORPAY";
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void updateTimestamp() {
        updatedAt = LocalDateTime.now();
    }
}