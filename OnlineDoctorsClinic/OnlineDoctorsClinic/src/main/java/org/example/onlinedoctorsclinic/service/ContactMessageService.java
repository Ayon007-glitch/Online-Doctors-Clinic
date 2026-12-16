package org.example.onlinedoctorsclinic.service;

import org.example.onlinedoctorsclinic.entity.ContactMessage;
import org.example.onlinedoctorsclinic.repository.ContactMessageRepository;
import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContactMessageService {

    @Autowired
    private ContactMessageRepository repository;

    @Value("${GOOGLE_APPS_SCRIPT_URL:}")
    private String googleAppsScriptUrl;

    @Value("${GOOGLE_APPS_SCRIPT_SECRET:}")
    private String googleAppsScriptSecret;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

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

    // Reply to a contact message through Google Apps Script
    public ContactMessage replyToMessage(long id, String reply) {

        ContactMessage message = getMessageById(id);

        if (reply == null || reply.isBlank()) {
            throw new IllegalArgumentException("Reply cannot be empty");
        }

        if (message.getEmail() == null || message.getEmail().isBlank()) {
            throw new IllegalArgumentException(
                    "Patient email address is missing"
            );
        }

        if (googleAppsScriptUrl == null ||
                googleAppsScriptUrl.isBlank() ||
                googleAppsScriptSecret == null ||
                googleAppsScriptSecret.isBlank()) {

            throw new IllegalStateException(
                    "Google Apps Script environment variables are not configured."
            );
        }

        String subject = "Re: " + message.getSubject();

        String emailBody =
                "Hello " + message.getName() + ",\n\n" +
                        reply.trim() +
                        "\n\nBest Regards,\nOnline Doctors Clinic";

        try {

            // Prepare the same JSON payload used by AppointmentService
            JSONObject payload = new JSONObject();

            payload.put("secret", googleAppsScriptSecret);
            payload.put("to", message.getEmail());
            payload.put("subject", subject);
            payload.put("body", emailBody);

            // Send request to Google Apps Script
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(googleAppsScriptUrl))
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            payload.toString()
                    ))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() < 200 ||
                    response.statusCode() >= 300) {

                throw new IllegalStateException(
                        "Google Apps Script request failed. HTTP " +
                                response.statusCode() + ": " + response.body()
                );
            }

            JSONObject result = new JSONObject(response.body());

            if (!result.optBoolean("success", false)) {
                throw new IllegalStateException(
                        "Email sending failed: " +
                                result.optString("message", "Unknown error")
                );
            }

            System.out.println(
                    "Contact reply email successfully sent to: " +
                            message.getEmail()
            );

            // Save reply only after successful email delivery response
            message.setAdminReply(reply.trim());
            message.setStatus("REPLIED");
            message.setRepliedAt(LocalDateTime.now());

            return repository.save(message);

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw new IllegalStateException(
                    "Google Apps Script email request was interrupted.",
                    e
            );

        } catch (Exception e) {

            System.err.println(
                    "Contact reply email failed: " + e.getMessage()
            );

            throw new IllegalStateException(
                    "Unable to send contact reply email: " +
                            e.getMessage(),
                    e
            );
        }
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