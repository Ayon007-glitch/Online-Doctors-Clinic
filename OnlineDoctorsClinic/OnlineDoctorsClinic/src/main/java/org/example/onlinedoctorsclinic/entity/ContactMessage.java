package org.example.onlinedoctorsclinic.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class ContactMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private String name;

    private String email;

    private String subject;

    @Column(length = 500)
    private String message;

    private String status = "NEW";

    @Column(length = 5000)
    private String adminReply;

    private LocalDateTime repliedAt;
}