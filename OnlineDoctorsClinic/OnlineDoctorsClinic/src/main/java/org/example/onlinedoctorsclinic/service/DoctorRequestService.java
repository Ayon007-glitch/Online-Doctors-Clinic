
package org.example.onlinedoctorsclinic.service;

import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.dto.AdminDashboardDTO;
import org.example.onlinedoctorsclinic.dto.AdminDoctorReviewDTO;
import org.example.onlinedoctorsclinic.dto.DoctorApplicationForm;
import org.example.onlinedoctorsclinic.entity.Doctor;
import org.example.onlinedoctorsclinic.entity.DoctorRequest;
import org.example.onlinedoctorsclinic.repository.DoctorRepository;
import org.example.onlinedoctorsclinic.repository.DoctorRequestRepository;
import org.example.onlinedoctorsclinic.repository.UserRepository;
import org.example.onlinedoctorsclinic.repository.AppointmentRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
 
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class DoctorRequestService {

    @Autowired
    private DoctorRequestRepository repository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Value("${app.upload.dir:uploads}")
    private String uploadDirectory;

    // ==========================================
    // DOCTOR APPLICATION WITH FILE UPLOAD
    // ==========================================

    @Transactional
    public DoctorRequest applyDoctor(DoctorApplicationForm form) {

        validateRequiredFile(form.getProfilePhotoFile(), "Profile photo");
        validateRequiredFile(form.getDegreeCertificateFile(), "Degree certificate");
        validateRequiredFile(form.getIdentityProofFile(), "Identity proof");

        validateOptionalFile(form.getClinicPhotoFile(), "Clinic photo");

        boolean emailExistsInRequest =
                repository.existsByEmailAndStatusIn(
                        form.getEmail(),
                        List.of("PENDING", "APPROVED")
                );

        boolean emailExistsInDoctor =
                doctorRepository.existsByEmail(form.getEmail());

        if (emailExistsInRequest || emailExistsInDoctor) {
            throw new RuntimeException("Email already registered!");
        }

        boolean phoneExistsInRequest =
                repository.existsByPhoneAndStatusIn(
                        form.getPhone(),
                        List.of("PENDING", "APPROVED")
                );

        boolean phoneExistsInDoctor =
                doctorRepository.existsByPhone(form.getPhone());

        if (phoneExistsInRequest || phoneExistsInDoctor) {
            throw new RuntimeException("Phone number already registered!");
        }

        boolean registrationExistsInRequest =
                repository.existsByRegistrationNumberAndStatusIn(
                        form.getRegistrationNumber(),
                        List.of("PENDING", "APPROVED")
                );

        boolean registrationExistsInDoctor =
                doctorRepository.existsByRegistrationNumber(
                        form.getRegistrationNumber()
                );

        if (registrationExistsInRequest || registrationExistsInDoctor) {
            throw new RuntimeException(
                    "Medical registration number already exists!"
            );
        }

        try {
            DoctorRequest doctor = new DoctorRequest();

            // PERSONAL INFORMATION
            doctor.setName(form.getName());
            doctor.setGender(form.getGender());
            doctor.setEmail(form.getEmail());
            doctor.setPassword(passwordEncoder.encode(form.getPassword()));
            doctor.setPhone(form.getPhone());

            // PROFESSIONAL INFORMATION
            doctor.setSpecialization(form.getSpecialization());
            doctor.setDegree(form.getDegree());
            doctor.setExperience(form.getExperience());
            doctor.setRegistrationNumber(form.getRegistrationNumber());
            doctor.setLanguages(form.getLanguages());

            // CLINIC INFORMATION
            doctor.setClinicName(form.getClinicName());
            doctor.setClinicType(form.getClinicType());
            doctor.setClinicPhone(form.getClinicPhone());
            doctor.setCity(form.getCity());
            doctor.setState(form.getState());
            doctor.setPincode(form.getPincode());
            doctor.setAddress(form.getAddress());

            // CONSULTATION FEES
            doctor.setConsultationFee(
                    form.getConsultationFee() != null
                            ? form.getConsultationFee() : 0.0
            );

            doctor.setOnlineFee(
                    form.getOnlineFee() != null
                            ? form.getOnlineFee() : 0.0
            );

            doctor.setOfflineFee(
                    form.getOfflineFee() != null
                            ? form.getOfflineFee() : 0.0
            );

            // AVAILABILITY
            doctor.setOnlineAvailable(form.getOnlineAvailable());
            doctor.setOfflineAvailable(form.getOfflineAvailable());
            doctor.setOpeningTime(form.getOpeningTime());
            doctor.setClosingTime(form.getClosingTime());
            doctor.setAvailableDays(form.getAvailableDays());
            doctor.setAppointmentDuration(form.getAppointmentDuration());

            // SAVE UPLOADED FILES
            doctor.setProfilePhoto(
                    saveUpload(form.getProfilePhotoFile(), "profile-photos")
            );

            doctor.setDegreeCertificate(
                    saveUpload(form.getDegreeCertificateFile(), "private-documents")
            );

            doctor.setIdentityProof(
                    saveUpload(form.getIdentityProofFile(), "private-documents")
            );

            if (form.getClinicPhotoFile() != null &&
                    !form.getClinicPhotoFile().isEmpty()) {

                doctor.setClinicPhoto(
                        saveUpload(form.getClinicPhotoFile(), "clinic-photos")
                );
            }

            doctor.setStatus("PENDING");

            return repository.save(doctor);

        } catch (IOException e) {
            throw new RuntimeException(
                    "Unable to save uploaded documents. Please try again.",
                    e
            );
        }
    }

    // ==========================================
    // FILE VALIDATION
    // ==========================================

    private void validateRequiredFile(MultipartFile file, String fieldName) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException(fieldName + " is required!");
        }

        validateFile(file, fieldName);
    }

    private void validateOptionalFile(MultipartFile file, String fieldName) {

        if (file != null && !file.isEmpty()) {
            validateFile(file, fieldName);
        }
    }

    private void validateFile(MultipartFile file, String fieldName) {

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException(
                    fieldName + " must not exceed 5 MB."
            );
        }

        String contentType = file.getContentType();

        List<String> allowedTypes = List.of(
                "image/jpeg",
                "image/png",
                "image/webp",
                "application/pdf"
        );

        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new RuntimeException(
                    "Unsupported file type for " + fieldName + "."
            );
        }

        boolean imageOnly =
                fieldName.equals("Profile photo") ||
                        fieldName.equals("Clinic photo");

        if (imageOnly && contentType.equals("application/pdf")) {
            throw new RuntimeException(
                    fieldName + " must be an image."
            );
        }
    }

    // ==========================================
    // SAVE FILE TO SERVER
    // ==========================================

    private String saveUpload(MultipartFile file, String folder)
            throws IOException {

        if (file == null || file.isEmpty()) {
            return null;
        }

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
                throw new RuntimeException("Unsupported file type!");
        }

        String fileName = UUID.randomUUID() + extension;

        Path folderPath = Paths.get(uploadDirectory, folder)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(folderPath);

        Path destination = folderPath.resolve(fileName).normalize();

        if (!destination.startsWith(folderPath)) {
            throw new RuntimeException("Invalid upload destination!");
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

    // ==========================================
    // GET ALL PENDING DOCTOR REQUESTS
    // ==========================================

    public List<DoctorRequest> getAllDoctorRequests() {
        return repository.findByStatus("PENDING");
    }

    // ==========================================
    // GET PENDING REQUESTS AS ADMIN DTO
    // ==========================================

    public List<AdminDoctorReviewDTO> getAllDoctorRequestReviews() {

        return repository.findByStatus("PENDING")
                .stream()
                .map(this::convertToAdminDoctorReviewDTO)
                .collect(Collectors.toList());
    }

    // ==========================================
    // GET DOCTOR REQUEST BY ID
    // ==========================================

    public Optional<DoctorRequest> getDoctorById(Long id) {
        return repository.findById(id);
    }

    // ==========================================
    // GET ONE DOCTOR REQUEST AS ADMIN DTO
    // ==========================================

    public AdminDoctorReviewDTO getDoctorReviewById(Long id) {

        DoctorRequest request = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor request not found!")
                );

        return convertToAdminDoctorReviewDTO(request);
    }

    // ==========================================
    // CONVERT DOCTOR REQUEST TO ADMIN DTO
    // ==========================================

    private AdminDoctorReviewDTO convertToAdminDoctorReviewDTO(
            DoctorRequest request) {

        AdminDoctorReviewDTO dto = new AdminDoctorReviewDTO();

        dto.setId(request.getId());

        // PERSONAL INFORMATION
        dto.setName(request.getName());
        dto.setGender(request.getGender());
        dto.setEmail(request.getEmail());
        dto.setPhone(request.getPhone());

        // PROFESSIONAL INFORMATION
        dto.setSpecialization(request.getSpecialization());
        dto.setDegree(request.getDegree());
        dto.setExperience(request.getExperience());
        dto.setRegistrationNumber(request.getRegistrationNumber());
        dto.setLanguages(request.getLanguages());

        // CLINIC INFORMATION
        dto.setClinicName(request.getClinicName());
        dto.setClinicType(request.getClinicType());
        dto.setClinicPhone(request.getClinicPhone());
        dto.setCity(request.getCity());
        dto.setState(request.getState());
        dto.setPincode(request.getPincode());
        dto.setAddress(request.getAddress());

        // CONSULTATION FEES
        dto.setConsultationFee(request.getConsultationFee());
        dto.setOnlineFee(request.getOnlineFee());
        dto.setOfflineFee(request.getOfflineFee());

        // AVAILABILITY
        dto.setOnlineAvailable(request.getOnlineAvailable());
        dto.setOfflineAvailable(request.getOfflineAvailable());
        dto.setOpeningTime(request.getOpeningTime());
        dto.setClosingTime(request.getClosingTime());
        dto.setAvailableDays(request.getAvailableDays());
        dto.setAppointmentDuration(request.getAppointmentDuration());

        // PUBLIC IMAGES
        dto.setProfilePhoto(request.getProfilePhoto());
        dto.setClinicPhoto(request.getClinicPhoto());

        // PRIVATE DOCUMENT ENDPOINTS
        if (request.getDegreeCertificate() != null) {
            dto.setDegreeCertificate(
                    "/admin/doctor/" + request.getId()
                            + "/document/degree-certificate"
            );
        }

        if (request.getIdentityProof() != null) {
            dto.setIdentityProof(
                    "/admin/doctor/" + request.getId()
                            + "/document/identity-proof"
            );
        }

        dto.setStatus(request.getStatus());

        return dto;
    }

    // ==========================================
    // GET PRIVATE DOCUMENT PATH
    // ==========================================

    public Path getPrivateDocumentPath(Long id, String documentType) {

        DoctorRequest request = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor request not found!")
                );

        String storedPath;

        switch (documentType.toLowerCase()) {

            case "degree-certificate":
                storedPath = request.getDegreeCertificate();
                break;

            case "identity-proof":
                storedPath = request.getIdentityProof();
                break;

            default:
                throw new RuntimeException("Invalid document type!");
        }

        if (storedPath == null || storedPath.isBlank()) {
            throw new RuntimeException("Document not found!");
        }

        // Only files saved in private-documents are allowed.
        Path privateFolder = Paths.get(
                uploadDirectory,
                "private-documents"
        ).toAbsolutePath().normalize();

        Path filePath = Paths.get(
                uploadDirectory,
                storedPath
        ).toAbsolutePath().normalize();

        if (!filePath.startsWith(privateFolder)) {
            throw new RuntimeException(
                    "Access to this document is not allowed."
            );
        }

        if (!Files.isRegularFile(filePath)) {
            throw new RuntimeException(
                    "Document file does not exist on the server."
            );
        }

        return filePath;
    }

    // ==========================================
    // APPROVE DOCTOR APPLICATION
    // ==========================================

    @Transactional
    public ApiResponse approveDoctor(Long id) {

        DoctorRequest request = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor request not found!")
                );

        if ("APPROVED".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "This doctor application is already approved!"
            );
        }

        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "Only pending applications can be approved!"
            );
        }

        request.setStatus("APPROVED");
        repository.save(request);

        Doctor doctor = new Doctor();

        // PERSONAL INFORMATION
        doctor.setName(request.getName());
        doctor.setGender(request.getGender());
        doctor.setEmail(request.getEmail());
        doctor.setPassword(request.getPassword());
        doctor.setPhone(request.getPhone());

        // PROFESSIONAL INFORMATION
        doctor.setSpecialization(request.getSpecialization());
        doctor.setDegree(request.getDegree());
        doctor.setExperience(request.getExperience());
        doctor.setRegistrationNumber(request.getRegistrationNumber());

        // CONSULTATION FEES
        doctor.setOnlineFee(request.getOnlineFee());
        doctor.setOfflineFee(request.getOfflineFee());
        doctor.setConsultationFee(request.getConsultationFee());
        doctor.setLanguages(request.getLanguages());

        // CLINIC INFORMATION
        doctor.setClinicName(request.getClinicName());
        doctor.setClinicType(request.getClinicType());
        doctor.setClinicPhone(request.getClinicPhone());
        doctor.setCity(request.getCity());
        doctor.setState(request.getState());
        doctor.setPincode(request.getPincode());
        doctor.setAddress(request.getAddress());

        // APPOINTMENT AVAILABILITY
        doctor.setOnlineAvailable(request.getOnlineAvailable());
        doctor.setOfflineAvailable(request.getOfflineAvailable());
        doctor.setOpeningTime(request.getOpeningTime());
        doctor.setClosingTime(request.getClosingTime());
        doctor.setAvailableDays(request.getAvailableDays());
        doctor.setAppointmentDuration(request.getAppointmentDuration());

        // DOCUMENTS / IMAGES
        doctor.setProfilePhoto(request.getProfilePhoto());
        doctor.setDegreeCertificate(request.getDegreeCertificate());
        doctor.setIdentityProof(request.getIdentityProof());
        doctor.setClinicPhoto(request.getClinicPhoto());

        doctorRepository.save(doctor);

        return new ApiResponse(
                true,
                "Doctor Approved Successfully"
        );
    }

    // ==========================================
    // REJECT DOCTOR APPLICATION
    // ==========================================

    @Transactional
    public ApiResponse rejectDoctor(Long id) {

        DoctorRequest request = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor request not found!")
                );

        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "Only pending applications can be rejected!"
            );
        }

        request.setStatus("REJECTED");
        repository.save(request);

        return new ApiResponse(
                true,
                "Doctor Application Rejected"
        );
    }

    // ==========================================
    // ADMIN DASHBOARD COUNTS
    // ==========================================

    public long getTotalUsers() {
        return userRepository.count();
    }

    public long getTotalDoctors() {
        return doctorRepository.count();
    }

    public long getPendingDoctorRequests() {
        return repository.countByStatus("PENDING");
    }

    public long getTotalAppointments() {
        return appointmentRepository.count();
    }

    public long getCompletedAppointments() {
        return appointmentRepository.countByStatus("COMPLETED");
    }

    public long getPendingAppointments() {
        return appointmentRepository.countByStatus("PENDING");
    }

    // ==========================================
    // GET COMPLETE ADMIN DASHBOARD
    // ==========================================

    public AdminDashboardDTO getAdminDashboard() {

        AdminDashboardDTO dashboard = new AdminDashboardDTO();

        dashboard.setTotalUsers(getTotalUsers());
        dashboard.setTotalDoctors(getTotalDoctors());
        dashboard.setApprovedDoctors(getTotalDoctors());

        dashboard.setPendingDoctorRequests(
                getPendingDoctorRequests()
        );

        dashboard.setTotalAppointments(
                getTotalAppointments()
        );

        dashboard.setPendingAppointments(
                getPendingAppointments()
        );

        dashboard.setAcceptedAppointments(
                appointmentRepository.countByStatus("ACCEPTED")
        );

        dashboard.setRejectedAppointments(
                appointmentRepository.countByStatus("REJECTED")
        );

        dashboard.setCancelledAppointments(
                appointmentRepository.countByStatus("CANCELLED")
        );

        return dashboard;
    }
}
