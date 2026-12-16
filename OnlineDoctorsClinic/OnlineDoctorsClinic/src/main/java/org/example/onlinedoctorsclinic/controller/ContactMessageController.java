
package org.example.onlinedoctorsclinic.controller;

import org.example.onlinedoctorsclinic.entity.ContactMessage;
import org.example.onlinedoctorsclinic.service.ContactMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/contact")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://online-doctors-clinic.pages.dev"
})
public class ContactMessageController {

    @Autowired
    private ContactMessageService service;

    // Submit a new contact message
    @PostMapping
    public ResponseEntity<?> saveMessage(
            @RequestBody ContactMessage message) {
        try {
            return ResponseEntity.ok(service.saveMessage(message));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Unable to submit contact message"));
        }
    }

    // Get all contact messages
    @GetMapping
    public ResponseEntity<List<ContactMessage>> getMessages() {
        return ResponseEntity.ok(service.getAllMessages());
    }

    // Get a single contact message
    @GetMapping("/{id}")
    public ResponseEntity<?> getMessageById(
            @PathVariable long id) {
        try {
            return ResponseEntity.ok(service.getMessageById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404)
                    .body(Map.of("error", "Contact message not found"));
        }
    }

    // Admin replies to a contact message
    @PostMapping("/{id}/reply")
    public ResponseEntity<?> replyToMessage(
            @PathVariable long id,
            @RequestBody Map<String, String> request) {

        String reply = request.get("reply");

        if (reply == null || reply.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Reply cannot be empty"));
        }

        try {
            ContactMessage updated =
                    service.replyToMessage(id, reply);

            return ResponseEntity.ok(updated);

        } catch (RuntimeException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of(
                            "error",
                            "Unable to send reply. Please check email configuration."
                    ));
        }
    }

    // Update message status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable long id,
            @RequestBody Map<String, String> request) {

        String status = request.get("status");

        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Status cannot be empty"));
        }

        try {
            return ResponseEntity.ok(
                    service.updateStatus(id, status)
            );
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Delete a contact message
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMessage(
            @PathVariable long id) {
        try {
            service.deleteMessage(id);

            return ResponseEntity.ok(
                    Map.of("message",
                            "Contact message deleted successfully")
            );
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Unable to delete message"));
        }
    }
}
