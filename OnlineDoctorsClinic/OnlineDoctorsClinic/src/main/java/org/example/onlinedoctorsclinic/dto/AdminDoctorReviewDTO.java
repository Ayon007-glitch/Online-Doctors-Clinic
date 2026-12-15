
package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminDoctorReviewDTO {
    private Long id;
    private String name;
    private String gender;
    private String email;
    private String phone;
    private String specialization;
    private String degree;
    private Integer experience;
    private String registrationNumber;
    private String languages;
    private String clinicName;
    private String clinicType;
    private String clinicPhone;
    private String city;
    private String state;
    private String pincode;
    private String address;
    private double consultationFee;
    private double onlineFee;
    private double offlineFee;
    private Boolean onlineAvailable;
    private Boolean offlineAvailable;
    private String openingTime;
    private String closingTime;
    private String availableDays;
    private Integer appointmentDuration;
    private String profilePhoto;
    private String degreeCertificate;
    private String identityProof;
    private String clinicPhoto;
    private String status;
}
