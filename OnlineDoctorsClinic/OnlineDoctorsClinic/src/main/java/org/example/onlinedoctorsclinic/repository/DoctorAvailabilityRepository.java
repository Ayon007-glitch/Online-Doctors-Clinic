package org.example.onlinedoctorsclinic.repository;

import org.example.onlinedoctorsclinic.entity.DoctorAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability,Long> {

    List<DoctorAvailability> findByDoctorEmail(String doctorEmail);

    DoctorAvailability findByDoctorEmailAndDay(String doctorEmail, String day);
}
