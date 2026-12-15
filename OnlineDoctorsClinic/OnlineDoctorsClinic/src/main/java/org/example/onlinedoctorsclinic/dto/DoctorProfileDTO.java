
package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoctorProfileDTO {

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
    private Double consultationFee;
    private String languages;

    // CLINIC INFORMATION
    private String clinicName;
    private String clinicType;
    private String clinicPhone;
    private String city;
    private String state;
    private String pincode;
    private String address;
    private String clinicPhoto;

    // CONSULTATION AND AVAILABILITY
    private Boolean onlineAvailable;
    private Boolean offlineAvailable;
    private Double onlineFee;
    private Double offlineFee;
    private Integer appointmentDuration;
    private String openingTime;
    private String closingTime;
    private String availableDays;

    // UPLOADED FILE PATHS
    private String profilePhoto;
    private String degreeCertificate;
    private String identityProof;
}
