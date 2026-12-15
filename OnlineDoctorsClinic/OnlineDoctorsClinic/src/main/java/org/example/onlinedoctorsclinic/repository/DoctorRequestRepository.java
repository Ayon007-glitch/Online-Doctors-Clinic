
package org.example.onlinedoctorsclinic.repository;

import org.example.onlinedoctorsclinic.entity.DoctorRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorRequestRepository
        extends JpaRepository<DoctorRequest, Long> {

    // GET PENDING DOCTOR REQUESTS
    List<DoctorRequest> findByStatus(String status);


    // CHECK DUPLICATE EMAIL
    DoctorRequest findByEmail(String email);

    boolean existsByEmailAndStatusIn(
            String email,
            List<String> statuses
    );


    // CHECK DUPLICATE PHONE
    DoctorRequest findByPhone(String phone);

    boolean existsByPhoneAndStatusIn(
            String phone,
            List<String> statuses
    );


    // CHECK DUPLICATE MEDICAL REGISTRATION NUMBER
    DoctorRequest findByRegistrationNumber(String registrationNumber);

    boolean existsByRegistrationNumberAndStatusIn(
            String registrationNumber,
            List<String> statuses
    );


    // COUNT APPLICATIONS BY STATUS
    long countByStatus(String status);

}
