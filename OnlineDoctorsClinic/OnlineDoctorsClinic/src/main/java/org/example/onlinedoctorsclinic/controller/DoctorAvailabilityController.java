package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.entity.DoctorAvailability;
import org.example.onlinedoctorsclinic.service.DoctorAvailabilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/availability")
public class DoctorAvailabilityController {

    @Autowired
    private DoctorAvailabilityService availabilityService;

    // Save doctor's availability
    @PostMapping("/save")
    public ApiResponse saveAvailability(@RequestBody DoctorAvailability availability) {
        return availabilityService.saveAvailability(availability);
    }

    // Get availability of a specific doctor
    @GetMapping("/{doctorEmail}")
    public List<DoctorAvailability> getAvailability(@PathVariable String doctorEmail) {
        return availabilityService.getAvailability(doctorEmail);
    }

    // Get all availability
    @GetMapping("/all")
    public List<DoctorAvailability> getAllAvailability() {
        return availabilityService.getAllAvailability();
    }
}