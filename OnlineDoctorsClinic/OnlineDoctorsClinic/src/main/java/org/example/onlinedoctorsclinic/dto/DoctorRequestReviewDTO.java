
package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoctorRequestReviewDTO {

    private Long id;

    // PERSONAL INFORMATION
    private String name;
    private String gender;
    private String email;
    private String phone;

    // PROFESSIONAL INFORMATION
    private String specialization;
    private String degree;
    private Integer experience;
    private String registrationNumber;
    private String languages;

    // CLINIC INFORMATION
    private String clinicName;
    private String clinicType;
    private String clinicPhone;

    private String city;
    private String state;
    private String pincode;
    private String address;

    // CONSULTATION FEES
    private double onlineFee;
    private double offlineFee;

    // AVAILABILITY
    private Boolean onlineAvailable;
    private Boolean offlineAvailable;

    private String openingTime;
    private String closingTime;
    private String availableDays;

    private Integer appointmentDuration;

    // DOCUMENTS
    private String profilePhoto;
    private String degreeCertificate;
    private String identityProof;
    private String clinicPhoto;

    // APPLICATION STATUS
    private String status;
}
