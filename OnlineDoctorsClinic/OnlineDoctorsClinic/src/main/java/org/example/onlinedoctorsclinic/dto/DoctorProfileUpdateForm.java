
package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
public class DoctorProfileUpdateForm {

    // PERSONAL INFORMATION
    private String email;
    private String name;
    private String gender;
    private String phone;

    // PROFESSIONAL INFORMATION
    private String specialization;
    private String degree;
    private Integer experience;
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
    private Double onlineFee;
    private Double offlineFee;

    // AVAILABILITY
    private Boolean onlineAvailable;
    private Boolean offlineAvailable;
    private String openingTime;
    private String closingTime;
    private String availableDays;
    private Integer appointmentDuration;

    // NEW DOCUMENT UPLOADS
    private MultipartFile profilePhotoFile;
    private MultipartFile degreeCertificateFile;
    private MultipartFile identityProofFile;
    private MultipartFile clinicPhotoFile;
}
