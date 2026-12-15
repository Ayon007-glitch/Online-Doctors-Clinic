
package org.example.onlinedoctorsclinic.repository;

import org.example.onlinedoctorsclinic.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    // FIND DOCTOR
    Doctor findByName(String name);

    Doctor findByEmail(String email);

    Doctor findByPhone(String phone);

    Doctor findByRegistrationNumber(String registrationNumber);


    // CHECK DUPLICATE EMAIL
    boolean existsByEmail(String email);


    // CHECK DUPLICATE PHONE
    boolean existsByPhone(String phone);


    // CHECK DUPLICATE MEDICAL REGISTRATION NUMBER
    boolean existsByRegistrationNumber(String registrationNumber);


    // SEARCH DOCTORS
    List<Doctor> findBySpecialization(String specialization);

    List<Doctor> findByCity(String city);


    // GET ALL SPECIALIZATIONS
    @Query("SELECT DISTINCT d.specialization FROM Doctor d")
    List<String> getAllSpecializations();

}
