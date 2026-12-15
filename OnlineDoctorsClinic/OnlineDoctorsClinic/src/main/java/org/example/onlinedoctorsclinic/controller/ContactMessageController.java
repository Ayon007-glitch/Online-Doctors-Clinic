package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.entity.ContactMessage;
import org.example.onlinedoctorsclinic.service.ContactMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/contact")
@CrossOrigin(origins = {"http://localhost:5173", "https://online-doctors-clinic.pages.dev"})
public class ContactMessageController {

    @Autowired
    private ContactMessageService service;

    // Submit a new contact message
    @PostMapping
    public ContactMessage saveMessage(@RequestBody ContactMessage message) {
        return service.saveMessage(message);
    }

    // Get all contact messages
    @GetMapping
    public List<ContactMessage> getMessages() {
        return service.getAllMessages();
    }

    // Get a single contact message
    @GetMapping("/{id}")
    public ContactMessage getMessageById(@PathVariable long id) {
        return service.getMessageById(id);
    }

    // Admin replies to a contact message
    @PostMapping("/{id}/reply")
    public ContactMessage replyToMessage(
            @PathVariable long id,
            @RequestBody Map<String, String> request) {

        String reply = request.get("reply");

        if (reply == null || reply.isBlank()) {
            throw new IllegalArgumentException("Reply cannot be empty");
        }

        return service.replyToMessage(id, reply);
    }

    // Update message status
    @PutMapping("/{id}/status")
    public ContactMessage updateStatus(
            @PathVariable long id,
            @RequestBody Map<String, String> request) {

        return service.updateStatus(id, request.get("status"));
    }

    // Delete a contact message
    @DeleteMapping("/{id}")
    public String deleteMessage(@PathVariable long id) {
        service.deleteMessage(id);
        return "Contact message deleted successfully";
    }
}
