package org.example.onlinedoctorsclinic.service;

import org.example.onlinedoctorsclinic.entity.ContactMessage;
import org.example.onlinedoctorsclinic.repository.ContactMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContactMessageService {

    @Autowired
    private ContactMessageRepository repository;

    @Autowired
    private JavaMailSender mailSender;

    // Save a new contact message
    public ContactMessage saveMessage(ContactMessage message) {
        message.setStatus("NEW");
        return repository.save(message);
    }

    // Get all contact messages
    public List<ContactMessage> getAllMessages() {
        return repository.findAll();
    }

    // Get a contact message by ID
    public ContactMessage getMessageById(long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Contact message not found"));
    }

    // Reply to a contact message through email
    public ContactMessage replyToMessage(long id, String reply) {

        ContactMessage message = getMessageById(id);

        SimpleMailMessage mail = new SimpleMailMessage();

        mail.setTo(message.getEmail());
        mail.setSubject("Re: " + message.getSubject());
        mail.setText(
                "Hello " + message.getName() + ",\n\n" +
                        reply +
                        "\n\nBest Regards,\nOnline Doctors Clinic"
        );

        // Send email first
        mailSender.send(mail);

        // Save reply after successful email sending
        message.setAdminReply(reply);
        message.setStatus("REPLIED");
        message.setRepliedAt(LocalDateTime.now());

        return repository.save(message);
    }

    // Update message status
    public ContactMessage updateStatus(long id, String status) {

        ContactMessage message = getMessageById(id);

        if (!List.of("NEW", "IN_PROGRESS", "REPLIED", "RESOLVED")
                .contains(status)) {
            throw new IllegalArgumentException("Invalid status");
        }

        message.setStatus(status);

        return repository.save(message);
    }

    // Delete a contact message
    public void deleteMessage(long id) {
        repository.deleteById(id);
    }
}