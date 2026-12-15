
package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.service.DoctorRequestService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = {"http://localhost:5173", "https://online-doctors-clinic.pages.dev"})
public class AdminController {

    private final DoctorRequestService doctorRequestService;

    public AdminController(DoctorRequestService doctorRequestService) {
        this.doctorRequestService = doctorRequestService;
    }

    // GET ALL PENDING DOCTOR REQUESTS
    @GetMapping("/pending-doctors")
    public ResponseEntity<?> getPendingDoctors() {
        return ResponseEntity.ok(
                doctorRequestService.getAllDoctorRequestReviews()
        );
    }

    // GET ONE DOCTOR APPLICATION DETAILS
    @GetMapping("/doctor/{id}")
    public ResponseEntity<?> getDoctorDetails(@PathVariable Long id) {
        return ResponseEntity.ok(
                doctorRequestService.getDoctorReviewById(id)
        );
    }

    // APPROVE DOCTOR
    @PutMapping("/approve/{id}")
    public ResponseEntity<?> approveDoctor(@PathVariable Long id) {
        return ResponseEntity.ok(
                doctorRequestService.approveDoctor(id)
        );
    }

    // REJECT DOCTOR
    @PutMapping("/reject/{id}")
    public ResponseEntity<?> rejectDoctor(@PathVariable Long id) {
        return ResponseEntity.ok(
                doctorRequestService.rejectDoctor(id)
        );
    }

    // ADMIN DASHBOARD
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        return ResponseEntity.ok(
                doctorRequestService.getAdminDashboard()
        );
    }

    // VIEW PRIVATE DOCTOR DOCUMENTS
    @GetMapping("/doctor/{id}/document/{documentType}")
    public ResponseEntity<Resource> getDoctorDocument(
            @PathVariable Long id,
            @PathVariable String documentType
    ) throws IOException {

        Path filePath = doctorRequestService.getPrivateDocumentPath(
                id,
                documentType
        );

        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            return ResponseEntity.notFound().build();
        }

        String contentType = Files.probeContentType(filePath);

        if (contentType == null) {
            contentType = "application/octet-stream";
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + filePath.getFileName() + "\""
                )
                .body(resource);
    }
}

