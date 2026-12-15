package org.example.onlinedoctorsclinic.service;

import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.entity.DoctorAvailability;
import org.example.onlinedoctorsclinic.repository.DoctorAvailabilityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DoctorAvailabilityService {
    @Autowired
    private DoctorAvailabilityRepository availabilityRepository;
    // Save availability
    public ApiResponse saveAvailability(DoctorAvailability availability) {

        DoctorAvailability existingAvailability =
                availabilityRepository.findByDoctorEmailAndDay(
                        availability.getDoctorEmail(),
                        availability.getDay()
                );

        if (existingAvailability != null) {

            existingAvailability.setStartTime(availability.getStartTime());
            existingAvailability.setEndTime(availability.getEndTime());
            existingAvailability.setAvailable(availability.isAvailable());

            availabilityRepository.save(existingAvailability);

            return new ApiResponse(true, "Availability Updated Successfully");
        }

        availabilityRepository.save(availability);

        return new ApiResponse(true, "Availability Saved Successfully");
    }
    // Get all availability of a doctor
    public List<DoctorAvailability> getAvailability(String doctorEmail) {

        return availabilityRepository.findByDoctorEmail(doctorEmail);
    }

    // Get all availability (for admin/testing)
    public List<DoctorAvailability> getAllAvailability() {

        return availabilityRepository.findAll();
    }

}
