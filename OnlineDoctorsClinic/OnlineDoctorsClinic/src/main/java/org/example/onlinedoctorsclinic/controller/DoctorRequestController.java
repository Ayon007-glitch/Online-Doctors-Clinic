
package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.dto.DoctorApplicationForm;
import org.example.onlinedoctorsclinic.entity.DoctorRequest;
import org.example.onlinedoctorsclinic.service.DoctorRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/doctor")
public class DoctorRequestController {

    @Autowired
    private DoctorRequestService service;

    @PostMapping(
            value = "/apply",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<Map<String, Object>> applyDoctor(
            @ModelAttribute DoctorApplicationForm form) {

        DoctorRequest savedDoctor = service.applyDoctor(form);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("message", "Doctor application submitted successfully!");
        response.put("applicationId", savedDoctor.getId());
        response.put("status", savedDoctor.getStatus());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
