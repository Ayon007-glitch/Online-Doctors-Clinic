package org.example.onlinedoctorsclinic.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class DoctorRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // PERSONAL INFORMATION

    private String name;
    private String gender;
    private String email;
    private String password;
    private String phone;

    // PROFESSIONAL INFORMATION

    private String specialization;
    private String degree;
    private Integer experience;
    private String registrationNumber;
    private String languages;

    // Keep this temporarily for compatibility with existing code
    private double consultationFee;

    // CLINIC INFORMATION

    private String clinicName;
    private String clinicType;

    private String city;
    private String state;
    private String pincode;

    @Column(length = 1000)
    private String address;

    private String clinicPhone;

    // CONSULTATION FEES

    private double onlineFee;
    private double offlineFee;

    // CLINIC AVAILABILITY

    private Boolean onlineAvailable;
    private Boolean offlineAvailable;

    private String openingTime;
    private String closingTime;

    // Example: Monday,Tuesday,Wednesday
    @Column(length = 500)
    private String availableDays;

    private Integer appointmentDuration;

    // DOCUMENTS

    private String profilePhoto;
    private String degreeCertificate;
    private String identityProof;
    private String clinicPhoto;

    // ADMIN VERIFICATION

    private String status;

}