package org.example.onlinedoctorsclinic.repository;

import org.example.onlinedoctorsclinic.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    User findByPhone(String phone);


    }

