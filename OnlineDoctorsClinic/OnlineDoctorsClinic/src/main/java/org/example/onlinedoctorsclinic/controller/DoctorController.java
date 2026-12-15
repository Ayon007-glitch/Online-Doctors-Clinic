
package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.dto.*;
import org.example.onlinedoctorsclinic.entity.Doctor;
import org.example.onlinedoctorsclinic.service.DoctorService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.util.HashMap;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/doctors")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    @Value("${app.upload.dir:uploads}")
    private String uploadDirectory;


    // ==========================================================
    // GET ALL DOCTORS
    // ==========================================================

    @GetMapping("/all")
    public List<Doctor> getAllDoctors() {

        return doctorService.getAllDoctors();

    }


    // ==========================================================
    // DOCTOR LOGIN
    // ==========================================================

    @PostMapping("/login")
    public Map<String, Object> loginDoctor(
            @RequestBody DoctorLoginRequest request) {

        Doctor doctor = doctorService.loginDoctor(
                request.getEmail(),
                request.getPassword()
        );

        Map<String, Object> response = new HashMap<>();

        if (doctor != null) {

            Map<String, Object> data = new HashMap<>();

            data.put("name", doctor.getName());
            data.put("email", doctor.getEmail());

            data.put(
                    "profilePhoto",
                    doctor.getProfilePhoto() == null
                            ? ""
                            : doctor.getProfilePhoto()
            );

            response.put("success", true);
            response.put("message", "Doctor Login Successful");
            response.put("data", data);

        } else {

            response.put("success", false);
            response.put("message", "Invalid Email or Password");

        }

        return response;
    }


    // ==========================================================
    // GET DOCTOR PROFILE PHOTO
    // ==========================================================

    @GetMapping("/profile-photo/{filename:.+}")
    public ResponseEntity<Resource> getProfilePhoto(
            @PathVariable String filename) {

        try {

            // Only allow generated image filenames.

            if (!filename.matches(
                    "[a-fA-F0-9-]{36}\\.(jpg|jpeg|png|webp)")) {

                return ResponseEntity.badRequest().build();
            }

            Path photoDirectory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize()
                    .resolve("profile-photos")
                    .normalize();

            Path photoPath = photoDirectory
                    .resolve(filename)
                    .normalize();

            if (!photoPath.startsWith(photoDirectory) ||
                    !Files.isRegularFile(photoPath)) {

                return ResponseEntity.notFound().build();
            }

            Resource resource = new UrlResource(
                    photoPath.toUri()
            );

            String contentType = Files.probeContentType(photoPath);

            MediaType mediaType = contentType != null
                    ? MediaType.parseMediaType(contentType)
                    : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(
                            HttpHeaders.CACHE_CONTROL,
                            "private, max-age=3600"
                    )
                    .body(resource);

        } catch (Exception e) {

            return ResponseEntity.notFound().build();

        }
    }


    // ==========================================================
    // GET DOCTORS BY SPECIALIZATION
    // ==========================================================

    @GetMapping("/specialization/{specialization}")
    public List<Doctor> getDoctorsBySpecialization(
            @PathVariable String specialization) {

        return doctorService.getDoctorsBySpecialization(
                specialization
        );
    }


    // ==========================================================
    // DOCTOR DASHBOARD
    // ==========================================================

    @GetMapping("/dashboard/{email}")
    public DoctorDashboardDTO getDoctorDashboard(
            @PathVariable String email) {

        return doctorService.getDoctorDashboard(email);

    }


    // ==========================================================
    // GET DOCTOR PROFILE
    // ==========================================================

    @GetMapping("/profile/{email}")
    public DoctorProfileDTO getDoctorProfile(
            @PathVariable String email) {

        return doctorService.getDoctorProfile(email);

    }


    // ==========================================================
    // UPDATE DOCTOR PROFILE
    // ==========================================================

    @PutMapping("/update")
    public ApiResponse updateDoctorProfile(
            @RequestBody DoctorProfileDTO dto) {

        return doctorService.updateDoctorProfile(dto);

    }


    // ==========================================================
    // UPDATE / REPLACE DOCTOR DOCUMENTS
    // ==========================================================

    @PutMapping(
            value = "/update-documents",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ApiResponse updateDoctorDocuments(

            @RequestParam("email")
            String email,

            @RequestParam(value = "profilePhoto", required = false)
            MultipartFile profilePhoto,

            @RequestParam(value = "degreeCertificate", required = false)
            MultipartFile degreeCertificate,

            @RequestParam(value = "identityProof", required = false)
            MultipartFile identityProof,

            @RequestParam(value = "clinicPhoto", required = false)
            MultipartFile clinicPhoto

    ) {

        return doctorService.updateDoctorDocuments(
                email,
                profilePhoto,
                degreeCertificate,
                identityProof,
                clinicPhoto
        );

    }


    // ==========================================================
    // CHANGE DOCTOR PASSWORD
    // ==========================================================

    @PostMapping("/change-password")
    public ApiResponse changePassword(
            @RequestBody DoctorChangePasswordDTO dto) {

        return doctorService.changePassword(dto);

    }


    // ==========================================================
    // GET ALL SPECIALIZATIONS
    // ==========================================================

    @GetMapping("/specializations")
    public List<String> getSpecializations() {

        return doctorService.getAllSpecializations();

    }

}
