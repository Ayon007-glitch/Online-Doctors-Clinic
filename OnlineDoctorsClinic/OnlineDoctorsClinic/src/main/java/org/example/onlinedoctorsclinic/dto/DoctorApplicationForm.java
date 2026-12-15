
package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
public class DoctorApplicationForm {
    // Personal information
    private String name;
    private String gender;
    private String email;
    private String password;
    private String phone;

    // Professional information
    private String specialization;
    private String degree;
    private Integer experience;
    private String registrationNumber;
    private String languages;

    // Clinic information
    private String clinicName;
    private String clinicType;
    private String clinicPhone;
    private String city;
    private String state;
    private String pincode;
    private String address;

    // Consultation fees
    private Double consultationFee;
    private Double onlineFee;
    private Double offlineFee;

    // Availability
    private Boolean onlineAvailable;
    private Boolean offlineAvailable;
    private String openingTime;
    private String closingTime;
    private String availableDays;
    private Integer appointmentDuration;

    // Uploaded files
    private MultipartFile profilePhotoFile;
    private MultipartFile degreeCertificateFile;
    private MultipartFile identityProofFile;
    private MultipartFile clinicPhotoFile;
}
