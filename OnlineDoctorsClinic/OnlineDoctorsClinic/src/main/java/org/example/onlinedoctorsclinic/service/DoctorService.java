
package org.example.onlinedoctorsclinic.service;

import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.dto.DoctorChangePasswordDTO;
import org.example.onlinedoctorsclinic.dto.DoctorProfileDTO;
import org.example.onlinedoctorsclinic.dto.DoctorDashboardDTO;

import org.example.onlinedoctorsclinic.entity.Appointment;
import org.example.onlinedoctorsclinic.entity.Doctor;

import org.example.onlinedoctorsclinic.repository.AppointmentRepository;
import org.example.onlinedoctorsclinic.repository.DoctorRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import java.util.List;
import java.util.UUID;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Value("${app.upload.dir:uploads}")
    private String uploadDirectory;


    // ==========================================================
    // GET ALL DOCTORS
    // ==========================================================

    public List<Doctor> getAllDoctors() {

        return doctorRepository.findAll();

    }


    // ==========================================================
    // DOCTOR LOGIN
    // ==========================================================

    public Doctor loginDoctor(String email, String password) {

        Doctor doctor = doctorRepository.findByEmail(email);

        if (doctor != null &&
                passwordEncoder.matches(password, doctor.getPassword())) {

            return doctor;
        }

        return null;
    }


    // ==========================================================
    // GET DOCTORS BY SPECIALIZATION
    // ==========================================================

    public List<Doctor> getDoctorsBySpecialization(String specialization) {

        return doctorRepository.findBySpecialization(specialization);

    }


    // ==========================================================
    // DOCTOR DASHBOARD
    // ==========================================================

    public DoctorDashboardDTO getDoctorDashboard(String email) {

        Doctor doctor = doctorRepository.findByEmail(email);

        if (doctor == null) {
            return null;
        }

        List<Appointment> appointments =
                appointmentRepository.findByDoctorName(doctor.getName());

        DoctorDashboardDTO dashboard = new DoctorDashboardDTO();

        dashboard.setDoctorName(doctor.getName());
        dashboard.setSpecialization(doctor.getSpecialization());
        dashboard.setTotalAppointments(appointments.size());

        int pending = 0;
        int accepted = 0;
        int rejected = 0;
        int cancelled = 0;

        for (Appointment appointment : appointments) {

            switch (appointment.getStatus()) {

                case "PENDING":
                    pending++;
                    break;

                case "ACCEPTED":
                    accepted++;
                    break;

                case "REJECTED":
                    rejected++;
                    break;

                case "CANCELLED":
                    cancelled++;
                    break;
            }
        }

        dashboard.setPendingAppointments(pending);
        dashboard.setAcceptedAppointments(accepted);
        dashboard.setRejectedAppointments(rejected);
        dashboard.setCancelledAppointments(cancelled);

        return dashboard;
    }


    // ==========================================================
    // GET DOCTOR PROFILE
    // ==========================================================

    public DoctorProfileDTO getDoctorProfile(String email) {

        Doctor doctor = doctorRepository.findByEmail(email);

        if (doctor == null) {
            return null;
        }

        DoctorProfileDTO dto = new DoctorProfileDTO();

        // PERSONAL INFORMATION

        dto.setName(doctor.getName());
        dto.setGender(doctor.getGender());
        dto.setEmail(doctor.getEmail());
        dto.setPhone(doctor.getPhone());


        // PROFESSIONAL INFORMATION

        dto.setSpecialization(doctor.getSpecialization());
        dto.setDegree(doctor.getDegree());
        dto.setExperience(doctor.getExperience());
        dto.setRegistrationNumber(doctor.getRegistrationNumber());
        dto.setLanguages(doctor.getLanguages());


        // CLINIC INFORMATION

        dto.setClinicName(doctor.getClinicName());
        dto.setClinicType(doctor.getClinicType());
        dto.setClinicPhone(doctor.getClinicPhone());

        dto.setCity(doctor.getCity());
        dto.setState(doctor.getState());
        dto.setPincode(doctor.getPincode());
        dto.setAddress(doctor.getAddress());


        // CONSULTATION AND AVAILABILITY

        dto.setConsultationFee(doctor.getConsultationFee());

        dto.setOnlineAvailable(doctor.getOnlineAvailable());
        dto.setOfflineAvailable(doctor.getOfflineAvailable());

        dto.setOnlineFee(doctor.getOnlineFee());
        dto.setOfflineFee(doctor.getOfflineFee());

        dto.setAppointmentDuration(doctor.getAppointmentDuration());

        dto.setOpeningTime(doctor.getOpeningTime());
        dto.setClosingTime(doctor.getClosingTime());
        dto.setAvailableDays(doctor.getAvailableDays());


        // UPLOADED DOCUMENTS

        dto.setProfilePhoto(doctor.getProfilePhoto());
        dto.setDegreeCertificate(doctor.getDegreeCertificate());
        dto.setIdentityProof(doctor.getIdentityProof());
        dto.setClinicPhoto(doctor.getClinicPhoto());

        return dto;
    }


    // ==========================================================
    // UPDATE DOCTOR PROFILE
    // ==========================================================

    public ApiResponse updateDoctorProfile(DoctorProfileDTO dto) {

        Doctor doctor = doctorRepository.findByEmail(dto.getEmail());

        if (doctor == null) {

            return new ApiResponse(
                    false,
                    "Doctor not found"
            );
        }


        // PERSONAL INFORMATION

        doctor.setName(dto.getName());
        doctor.setGender(dto.getGender());
        doctor.setPhone(dto.getPhone());


        // PROFESSIONAL INFORMATION

        doctor.setSpecialization(dto.getSpecialization());
        doctor.setDegree(dto.getDegree());
        doctor.setExperience(dto.getExperience());
        doctor.setLanguages(dto.getLanguages());


        // CLINIC INFORMATION

        doctor.setClinicName(dto.getClinicName());
        doctor.setClinicType(dto.getClinicType());
        doctor.setClinicPhone(dto.getClinicPhone());

        doctor.setCity(dto.getCity());
        doctor.setState(dto.getState());
        doctor.setPincode(dto.getPincode());
        doctor.setAddress(dto.getAddress());


        // CONSULTATION AND AVAILABILITY

        doctor.setConsultationFee(dto.getConsultationFee());

        doctor.setOnlineAvailable(dto.getOnlineAvailable());
        doctor.setOfflineAvailable(dto.getOfflineAvailable());

        doctor.setOnlineFee(dto.getOnlineFee());
        doctor.setOfflineFee(dto.getOfflineFee());

        doctor.setAppointmentDuration(dto.getAppointmentDuration());

        doctor.setOpeningTime(dto.getOpeningTime());
        doctor.setClosingTime(dto.getClosingTime());
        doctor.setAvailableDays(dto.getAvailableDays());


        // IMPORTANT:
        // Uploaded documents are updated separately.
        // Do not overwrite existing document paths here.

        doctorRepository.save(doctor);

        return new ApiResponse(
                true,
                "Profile Updated Successfully"
        );
    }


    // ==========================================================
    // UPDATE DOCTOR DOCUMENTS
    // ==========================================================

    public ApiResponse updateDoctorDocuments(
            String email,
            MultipartFile profilePhoto,
            MultipartFile degreeCertificate,
            MultipartFile identityProof,
            MultipartFile clinicPhoto) {

        Doctor doctor = doctorRepository.findByEmail(email);

        if (doctor == null) {

            return new ApiResponse(
                    false,
                    "Doctor not found"
            );
        }

        if (isEmpty(profilePhoto) &&
                isEmpty(degreeCertificate) &&
                isEmpty(identityProof) &&
                isEmpty(clinicPhoto)) {

            return new ApiResponse(
                    false,
                    "Please select at least one document"
            );
        }

        try {

            // PROFILE PHOTO

            if (!isEmpty(profilePhoto)) {

                validateFile(profilePhoto, true);

                String path = saveUpload(
                        profilePhoto,
                        "profile-photos"
                );

                doctor.setProfilePhoto(path);
            }


            // DEGREE CERTIFICATE

            if (!isEmpty(degreeCertificate)) {

                validateFile(degreeCertificate, false);

                String path = saveUpload(
                        degreeCertificate,
                        "private-documents"
                );

                doctor.setDegreeCertificate(path);
            }


            // IDENTITY PROOF

            if (!isEmpty(identityProof)) {

                validateFile(identityProof, false);

                String path = saveUpload(
                        identityProof,
                        "private-documents"
                );

                doctor.setIdentityProof(path);
            }


            // CLINIC PHOTO

            if (!isEmpty(clinicPhoto)) {

                validateFile(clinicPhoto, true);

                String path = saveUpload(
                        clinicPhoto,
                        "clinic-photos"
                );

                doctor.setClinicPhoto(path);
            }


            doctorRepository.save(doctor);

            return new ApiResponse(
                    true,
                    "Documents Updated Successfully"
            );

        } catch (IOException e) {

            e.printStackTrace();

            return new ApiResponse(
                    false,
                    "Unable to upload documents"
            );
        }
    }


    // ==========================================================
    // CHECK EMPTY FILE
    // ==========================================================

    private boolean isEmpty(MultipartFile file) {

        return file == null || file.isEmpty();

    }


    // ==========================================================
    // VALIDATE UPLOADED FILE
    // ==========================================================

    private void validateFile(
            MultipartFile file,
            boolean imageOnly) {

        if (file.getSize() > 5 * 1024 * 1024) {

            throw new RuntimeException(
                    "File size must not exceed 5 MB"
            );
        }

        String contentType = file.getContentType();

        List<String> allowedTypes = List.of(
                "image/jpeg",
                "image/png",
                "image/webp",
                "application/pdf"
        );

        if (contentType == null ||
                !allowedTypes.contains(contentType)) {

            throw new RuntimeException(
                    "Unsupported file type"
            );
        }

        if (imageOnly &&
                contentType.equals("application/pdf")) {

            throw new RuntimeException(
                    "Only image files are allowed"
            );
        }
    }


    // ==========================================================
    // SAVE UPLOADED FILE
    // ==========================================================

    private String saveUpload(
            MultipartFile file,
            String folder) throws IOException {

        String contentType = file.getContentType();

        String extension;

        switch (contentType == null ? "" : contentType) {

            case "image/jpeg":
                extension = ".jpg";
                break;

            case "image/png":
                extension = ".png";
                break;

            case "image/webp":
                extension = ".webp";
                break;

            case "application/pdf":
                extension = ".pdf";
                break;

            default:
                throw new RuntimeException(
                        "Unsupported file type"
                );
        }

        String fileName = UUID.randomUUID() + extension;

        Path folderPath = Paths.get(
                uploadDirectory,
                folder
        ).toAbsolutePath().normalize();

        Files.createDirectories(folderPath);

        Path destination = folderPath
                .resolve(fileName)
                .normalize();

        if (!destination.startsWith(folderPath)) {

            throw new RuntimeException(
                    "Invalid upload destination"
            );
        }

        try (var inputStream = file.getInputStream()) {

            Files.copy(
                    inputStream,
                    destination,
                    StandardCopyOption.REPLACE_EXISTING
            );
        }

        return folder + "/" + fileName;
    }


    // ==========================================================
    // CHANGE PASSWORD
    // ==========================================================

    public ApiResponse changePassword(DoctorChangePasswordDTO dto) {

        Doctor doctor = doctorRepository.findByEmail(dto.getEmail());

        if (doctor == null) {

            return new ApiResponse(
                    false,
                    "Doctor not found"
            );
        }

        if (!passwordEncoder.matches(
                dto.getOldPassword(),
                doctor.getPassword())) {

            return new ApiResponse(
                    false,
                    "Old Password is Incorrect"
            );
        }

        doctor.setPassword(
                passwordEncoder.encode(dto.getNewPassword())
        );

        doctorRepository.save(doctor);

        return new ApiResponse(
                true,
                "Password Changed Successfully"
        );
    }


    // ==========================================================
    // GET ALL SPECIALIZATIONS
    // ==========================================================

    public List<String> getAllSpecializations() {

        return doctorRepository.getAllSpecializations();

    }

}
