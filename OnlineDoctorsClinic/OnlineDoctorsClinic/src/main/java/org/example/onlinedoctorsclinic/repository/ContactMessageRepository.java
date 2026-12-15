package org.example.onlinedoctorsclinic.repository;

import org.example.onlinedoctorsclinic.entity.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessage,Long> {
}
