package org.example.onlinedoctorsclinic.service;

import com.razorpay.Order;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.json.JSONArray;
import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.dto.PatientDashboardDTO;
import org.example.onlinedoctorsclinic.entity.Appointment;
import org.example.onlinedoctorsclinic.entity.Doctor;
import org.example.onlinedoctorsclinic.repository.AppointmentRepository;
import org.example.onlinedoctorsclinic.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Value("${GOOGLE_APPS_SCRIPT_URL:}")
    private String googleAppsScriptUrl;

    @Value("${GOOGLE_APPS_SCRIPT_SECRET:}")
    private String googleAppsScriptSecret;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private static final int BOOKING_WINDOW_DAYS = 30;

    private static final int PAYMENT_EXPIRY_MINUTES = 10;

    private static final List<String> OCCUPIED_STATUSES = List.of(
            "PENDING", "ACCEPTED", "CONFIRMED"
    );

    private static final DateTimeFormatter STORAGE_TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm");

    private static final DateTimeFormatter DISPLAY_TIME_FORMAT =
            DateTimeFormatter.ofPattern("hh:mm a", Locale.ENGLISH);

    // BOOK APPOINTMENT
    @Transactional
    public Appointment bookAppointment(Appointment appointment) {
        if (appointment == null ||
                appointment.getAppointmentDate() == null ||
                appointment.getAppointmentTime() == null) {
            return null;
        }

        Doctor doctor = null;

        if (appointment.getDoctorId() != null) {
            doctor = doctorRepository.findById(
                    appointment.getDoctorId()
            ).orElse(null);
        }

        if (doctor == null && appointment.getDoctorName() != null) {
            doctor = doctorRepository.findByName(
                    appointment.getDoctorName()
            );
        }

        if (doctor == null) return null;

        String normalizedTime = normalizeAppointmentTime(
                appointment.getAppointmentTime()
        );

        if (normalizedTime.isBlank()) return null;

        LocalDate selectedDate;

        try {
            selectedDate = LocalDate.parse(
                    appointment.getAppointmentDate()
            );
        } catch (DateTimeParseException e) {
            return null;
        }

        LocalDate today = LocalDate.now();
        LocalDate lastBookingDate = today.plusDays(
                BOOKING_WINDOW_DAYS - 1
        );

        if (selectedDate.isBefore(today) ||
                selectedDate.isAfter(lastBookingDate)) {
            return null;
        }

        List<String> availableSlots = getAvailableSlots(
                doctor.getId(),
                appointment.getAppointmentDate()
        );

        boolean validSlot = availableSlots.stream()
                .anyMatch(slot ->
                        normalizeAppointmentTime(slot).equals(normalizedTime)
                );

        if (!validSlot) return null;

        List<Appointment> existingAppointments =
                appointmentRepository.findByDoctorIdAndAppointmentDate(
                        doctor.getId(),
                        appointment.getAppointmentDate()
                );

        boolean slotBooked = existingAppointments.stream()
                .anyMatch(existing ->
                        normalizeAppointmentTime(
                                existing.getAppointmentTime()
                        ).equals(normalizedTime) &&
                                isAppointmentSlotOccupied(existing)
                );

        if (slotBooked) return null;

        appointment.setDoctorId(doctor.getId());
        appointment.setDoctorName(doctor.getName());
        appointment.setSpecialization(doctor.getSpecialization());
        appointment.setClinicPhone(doctor.getClinicPhone());
        appointment.setAppointmentTime(normalizedTime);
        appointment.setStatus("PENDING");
        appointment.setConsultationType(null);
        appointment.setPaymentStatus("NOT_INITIATED");
        appointment.setPaymentAmount(null);
        appointment.setPaymentMethod(null);
        appointment.setRazorpayOrderId(null);
        appointment.setPaymentTransactionId(null);
        appointment.setPaymentSignature(null);
        appointment.setPaymentDate(null);
        appointment.setPaymentExpiresAt(null);
        appointment.setPaymentFailureReason(null);

        return appointmentRepository.save(appointment);
    }

    // CHECK WHETHER AN APPOINTMENT OCCUPIES ITS SLOT
    private boolean isAppointmentSlotOccupied(
            Appointment appointment) {

        if (appointment.getStatus() == null ||
                !OCCUPIED_STATUSES.contains(
                        appointment.getStatus().toUpperCase(Locale.ROOT))) {
            return false;
        }

        if ("ONLINE".equalsIgnoreCase(
                appointment.getConsultationType()) &&
                "PENDING".equalsIgnoreCase(
                        appointment.getPaymentStatus())) {

            LocalDateTime expiry = appointment.getPaymentExpiresAt();

            if (expiry == null || expiry.isBefore(LocalDateTime.now())) {
                return false;
            }
        }

        return true;
    }

    // SELECT OFFLINE CONSULTATION
    @Transactional
    public Appointment selectOfflineConsultation(
            Long appointmentId,
            String patientEmail) {

        Appointment appointment = getPatientAppointment(
                appointmentId, patientEmail
        );

        Doctor doctor = doctorRepository.findById(
                appointment.getDoctorId()
        ).orElseThrow(() ->
                new IllegalArgumentException("Doctor not found.")
        );

        if (!Boolean.TRUE.equals(doctor.getOfflineAvailable())) {
            throw new IllegalArgumentException(
                    "This doctor does not offer offline consultations."
            );
        }

        if ("ONLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {
            throw new IllegalArgumentException(
                    "Online consultation has already been selected."
            );
        }

        BigDecimal offlineFee = BigDecimal.valueOf(
                doctor.getOfflineFee()
        );

        appointment.setConsultationType("OFFLINE");
        appointment.setClinicPhone(doctor.getClinicPhone());
        appointment.setPaymentAmount(offlineFee);
        appointment.setPaymentMethod("OFFLINE");
        appointment.setPaymentStatus("NOT_REQUIRED");
        appointment.setPaymentExpiresAt(null);

        return appointmentRepository.save(appointment);
    }

    // PREPARE ONLINE CONSULTATION
    @Transactional
    public Appointment prepareOnlineConsultation(
            Long appointmentId,
            String patientEmail) {

        Appointment appointment = getPatientAppointment(
                appointmentId, patientEmail
        );

        Doctor doctor = doctorRepository.findById(
                appointment.getDoctorId()
        ).orElseThrow(() ->
                new IllegalArgumentException("Doctor not found.")
        );

        if (!Boolean.TRUE.equals(doctor.getOnlineAvailable())) {
            throw new IllegalArgumentException(
                    "This doctor does not offer online consultations."
            );
        }

        if ("OFFLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {
            throw new IllegalArgumentException(
                    "Offline consultation has already been selected."
            );
        }

        if ("PAID".equalsIgnoreCase(
                appointment.getPaymentStatus())) {
            throw new IllegalArgumentException(
                    "This appointment has already been paid."
            );
        }

        if (doctor.getOnlineFee() <= 0) {
            throw new IllegalArgumentException(
                    "The doctor's online consultation fee is not configured."
            );
        }

        BigDecimal onlineFee = BigDecimal.valueOf(
                doctor.getOnlineFee()
        );

        appointment.setConsultationType("ONLINE");
        appointment.setPaymentAmount(onlineFee);
        appointment.setPaymentMethod("RAZORPAY");
        appointment.setPaymentStatus("PENDING");
        appointment.setPaymentFailureReason(null);
        appointment.setRazorpayOrderId(null);
        appointment.setPaymentTransactionId(null);
        appointment.setPaymentSignature(null);
        appointment.setPaymentDate(null);
        appointment.setPaymentExpiresAt(
                LocalDateTime.now().plusMinutes(
                        PAYMENT_EXPIRY_MINUTES
                )
        );

        return appointmentRepository.save(appointment);
    }

    // CREATE RAZORPAY TEST MODE ORDER
    @Transactional
    public Map<String, Object> createRazorpayOrder(
            Long appointmentId,
            String patientEmail) {

        Appointment appointment = getPatientAppointment(
                appointmentId, patientEmail
        );

        if (!"ONLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {
            throw new IllegalArgumentException(
                    "Please select online consultation first."
            );
        }

        if ("PAID".equalsIgnoreCase(
                appointment.getPaymentStatus())) {
            throw new IllegalArgumentException(
                    "This appointment has already been paid."
            );
        }

        if (!"PENDING".equalsIgnoreCase(
                appointment.getPaymentStatus())) {
            throw new IllegalArgumentException(
                    "This appointment is not awaiting payment."
            );
        }

        if (appointment.getPaymentExpiresAt() == null ||
                appointment.getPaymentExpiresAt().isBefore(
                        LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Payment session expired. Please select online consultation again."
            );
        }

        if (appointment.getPaymentAmount() == null ||
                appointment.getPaymentAmount().compareTo(
                        BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Invalid consultation fee."
            );
        }

        if (razorpayKeyId == null || razorpayKeyId.isBlank() ||
                razorpayKeySecret == null ||
                razorpayKeySecret.isBlank()) {
            throw new IllegalStateException(
                    "Razorpay credentials are not configured."
            );
        }

        // Reuse an existing order if one was already created.
        if (appointment.getRazorpayOrderId() != null &&
                !appointment.getRazorpayOrderId().isBlank()) {
            return buildRazorpayOrderResponse(
                    appointment,
                    appointment.getRazorpayOrderId()
            );
        }

        try {
            long amountInPaise = appointment.getPaymentAmount()
                    .movePointRight(2)
                    .longValueExact();

            if (amountInPaise < 100) {
                throw new IllegalArgumentException(
                        "The minimum Razorpay payment amount is Rs. 1."
                );
            }

            RazorpayClient razorpayClient = new RazorpayClient(
                    razorpayKeyId,
                    razorpayKeySecret
            );

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put(
                    "receipt",
                    "appt_" + appointment.getId() + "_" +
                            System.currentTimeMillis()
            );

            JSONObject notes = new JSONObject();
            notes.put(
                    "appointment_id",
                    appointment.getId().toString()
            );
            notes.put(
                    "patient_email",
                    appointment.getPatientEmail()
            );

            orderRequest.put("notes", notes);

            Order order = razorpayClient.orders.create(orderRequest);

            String razorpayOrderId = order.get("id");

            if (razorpayOrderId == null ||
                    razorpayOrderId.isBlank()) {
                throw new IllegalStateException(
                        "Razorpay did not return an order ID."
                );
            }

            appointment.setRazorpayOrderId(razorpayOrderId);
            appointment.setPaymentProvider("RAZORPAY");

            appointmentRepository.save(appointment);

            return buildRazorpayOrderResponse(
                    appointment,
                    razorpayOrderId
            );

        } catch (RazorpayException e) {
            throw new IllegalStateException(
                    "Unable to create Razorpay order: " + e.getMessage()
            );
        }
    }

    // BUILD ORDER RESPONSE FOR REACT CHECKOUT
    private Map<String, Object> buildRazorpayOrderResponse(
            Appointment appointment,
            String orderId) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("keyId", razorpayKeyId);
        response.put("orderId", orderId);
        response.put("appointmentId", appointment.getId());
        response.put(
                "amount",
                appointment.getPaymentAmount()
                        .movePointRight(2)
                        .longValueExact()
        );
        response.put("currency", "INR");
        response.put("patientName", appointment.getPatientName());
        response.put("patientEmail", appointment.getPatientEmail());
        response.put("patientPhone", appointment.getPatientPhone());

        return response;
    }

    // VERIFY RAZORPAY PAYMENT
    @Transactional
    public Appointment verifyRazorpayPayment(
            Long appointmentId,
            String patientEmail,
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature) {

        Appointment appointment = getPatientAppointment(
                appointmentId, patientEmail
        );

        if (!"ONLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {
            throw new IllegalArgumentException(
                    "This appointment is not an online consultation."
            );
        }

        if ("PAID".equalsIgnoreCase(
                appointment.getPaymentStatus())) {

            if (razorpayPaymentId != null &&
                    razorpayPaymentId.equals(
                            appointment.getPaymentTransactionId())) {
                return appointment;
            }

            throw new IllegalArgumentException(
                    "This appointment has already been paid."
            );
        }

        if (razorpayOrderId == null ||
                razorpayPaymentId == null ||
                razorpaySignature == null ||
                razorpayOrderId.isBlank() ||
                razorpayPaymentId.isBlank() ||
                razorpaySignature.isBlank()) {
            throw new IllegalArgumentException(
                    "Payment verification details are incomplete."
            );
        }

        // Always compare with the order ID stored on our server.
        String storedOrderId = appointment.getRazorpayOrderId();

        if (storedOrderId == null ||
                !storedOrderId.equals(razorpayOrderId)) {
            throw new IllegalArgumentException(
                    "Invalid Razorpay order ID."
            );
        }

        if (appointment.getPaymentExpiresAt() == null ||
                appointment.getPaymentExpiresAt().isBefore(
                        LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Payment session expired."
            );
        }

        try {
            JSONObject signatureOptions = new JSONObject();
            signatureOptions.put(
                    "razorpay_order_id",
                    storedOrderId
            );
            signatureOptions.put(
                    "razorpay_payment_id",
                    razorpayPaymentId
            );
            signatureOptions.put(
                    "razorpay_signature",
                    razorpaySignature
            );

            boolean signatureValid = Utils.verifyPaymentSignature(
                    signatureOptions,
                    razorpayKeySecret
            );

            if (!signatureValid) {
                throw new IllegalArgumentException(
                        "Payment signature verification failed."
                );
            }

            RazorpayClient razorpayClient = new RazorpayClient(
                    razorpayKeyId,
                    razorpayKeySecret
            );

            // Fetch payment directly from Razorpay.
            Payment payment = razorpayClient.payments.fetch(
                    razorpayPaymentId
            );

            String fetchedOrderId = payment.get("order_id");
            String paymentStatus = payment.get("status");
            String currency = payment.get("currency");

            long actualAmount = ((Number) payment.get("amount"))
                    .longValue();

            long expectedAmount = appointment.getPaymentAmount()
                    .movePointRight(2)
                    .longValueExact();

            if (!storedOrderId.equals(fetchedOrderId)) {
                throw new IllegalArgumentException(
                        "Payment does not belong to this appointment order."
                );
            }

            if (actualAmount != expectedAmount) {
                throw new IllegalArgumentException(
                        "Payment amount does not match the consultation fee."
                );
            }

            if (!"INR".equalsIgnoreCase(currency)) {
                throw new IllegalArgumentException(
                        "Invalid payment currency."
                );
            }

            if (!"captured".equalsIgnoreCase(paymentStatus)) {
                throw new IllegalArgumentException(
                        "Payment is not captured yet. Current payment status: " +
                                paymentStatus
                );
            }

            appointment.setPaymentStatus("PAID");
            appointment.setPaymentTransactionId(razorpayPaymentId);
            appointment.setPaymentSignature(razorpaySignature);
            appointment.setPaymentDate(LocalDateTime.now());
            appointment.setPaymentFailureReason(null);
            appointment.setPaymentExpiresAt(null);

            return appointmentRepository.save(appointment);

        } catch (RazorpayException e) {
            throw new IllegalStateException(
                    "Unable to verify payment with Razorpay: " +
                            e.getMessage()
            );
        }
    }

    // VERIFY THAT APPOINTMENT BELONGS TO PATIENT
    private Appointment getPatientAppointment(
            Long appointmentId,
            String patientEmail) {

        if (patientEmail == null || patientEmail.isBlank()) {
            throw new IllegalArgumentException(
                    "Patient email is required."
            );
        }

        Appointment appointment = appointmentRepository.findById(
                appointmentId
        ).orElseThrow(() ->
                new IllegalArgumentException("Appointment not found.")
        );

        if (!patientEmail.equalsIgnoreCase(
                appointment.getPatientEmail())) {
            throw new IllegalArgumentException(
                    "You are not authorized to access this appointment."
            );
        }

        if (!"PENDING".equalsIgnoreCase(
                appointment.getStatus())) {
            throw new IllegalArgumentException(
                    "This appointment cannot be modified."
            );
        }

        return appointment;
    }

    // SEND APPOINTMENT ACCEPTANCE EMAIL
    private void sendAppointmentAcceptedEmail(
            Appointment appointment,
            Doctor doctor) {

        String subject = "Appointment Confirmed - Appointment #" +
                appointment.getId();

        String appointmentTime = appointment.getAppointmentTime();

        try {
            LocalTime parsedTime = LocalTime.parse(
                    appointmentTime,
                    STORAGE_TIME_FORMAT
            );
            appointmentTime = parsedTime.format(
                    DISPLAY_TIME_FORMAT
            );
        } catch (DateTimeParseException ignored) {
        }

        StringBuilder emailText = new StringBuilder();

        emailText.append("Hello ")
                .append(appointment.getPatientName())
                .append(",\n\n");

        emailText.append(
                "Good news! Your doctor has accepted your appointment.\n\n"
        );

        emailText.append("APPOINTMENT DETAILS\n");
        emailText.append("------------------------------\n");
        emailText.append("Appointment ID: ")
                .append(appointment.getId()).append("\n");
        emailText.append("Patient Name: ")
                .append(appointment.getPatientName()).append("\n");
        emailText.append("Doctor Name: ")
                .append(doctor.getName()).append("\n");
        emailText.append("Specialization: ")
                .append(safeValue(doctor.getSpecialization())).append("\n");
        emailText.append("Appointment Date: ")
                .append(appointment.getAppointmentDate()).append("\n");
        emailText.append("Appointment Time: ")
                .append(appointmentTime).append("\n");
        emailText.append("Appointment Status: ACCEPTED\n");
        emailText.append("Consultation Type: ")
                .append(safeValue(appointment.getConsultationType()))
                .append("\n\n");

        if ("OFFLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {

            emailText.append("CLINIC DETAILS\n");
            emailText.append("------------------------------\n");
            emailText.append("Clinic Name: ")
                    .append(safeValue(doctor.getClinicName())).append("\n");
            emailText.append("Clinic Type: ")
                    .append(safeValue(doctor.getClinicType())).append("\n");
            emailText.append("Address: ")
                    .append(buildClinicAddress(doctor)).append("\n");
            emailText.append("Clinic Phone: ")
                    .append(safeValue(doctor.getClinicPhone())).append("\n");
            emailText.append("Consultation Fee: Rs. ")
                    .append(offlineFeeText(appointment)).append("\n\n");
            emailText.append(
                    "Please visit the clinic at the scheduled date and time.\n"
            );

        } else if ("ONLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {

            emailText.append("ONLINE CONSULTATION DETAILS\n");
            emailText.append("------------------------------\n");
            emailText.append("Consultation Fee: Rs. ")
                    .append(appointment.getPaymentAmount() == null
                            ? "Not available"
                            : appointment.getPaymentAmount().toPlainString())
                    .append("\n");

            emailText.append("Payment Status: PAID\n");

            emailText.append("Meeting Link: ")
                    .append(appointment.getMeetingLink())
                    .append("\n\n");

            emailText.append(
                    "Please join the online consultation at the scheduled date and time.\n"
            );
        }

        emailText.append(
                "Thank you for choosing YourDoctorNow!\n\n"
        );
        emailText.append("Best Regards,\n");
        emailText.append("YourDoctorNow Team");

        // Email failures must not roll back a successfully accepted appointment.
        if (googleAppsScriptUrl == null || googleAppsScriptUrl.isBlank() ||
                googleAppsScriptSecret == null || googleAppsScriptSecret.isBlank()) {
            System.err.println(
                    "Appointment email skipped: Google Apps Script environment variables are not configured."
            );
            return;
        }

        if (appointment.getPatientEmail() == null ||
                appointment.getPatientEmail().isBlank()) {
            System.err.println(
                    "Appointment email skipped: patient email is missing. Appointment ID: " +
                            appointment.getId()
            );
            return;
        }

        try {
            JSONObject payload = new JSONObject();
            payload.put("secret", googleAppsScriptSecret);
            payload.put("to", appointment.getPatientEmail());
            payload.put("subject", subject);
            payload.put("body", emailText.toString());

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(googleAppsScriptUrl))
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload.toString()))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                System.err.println(
                        "Google Apps Script email request failed. HTTP " +
                                response.statusCode() + ": " + response.body()
                );
                return;
            }

            JSONObject result = new JSONObject(response.body());
            if (result.optBoolean("success", false)) {
                System.out.println(
                        "Appointment acceptance email sent to patient. Appointment ID: " +
                                appointment.getId()
                );
            } else {
                System.err.println(
                        "Google Apps Script could not send appointment email. Response: " +
                                result.optString("message", "Unknown error")
                );
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println(
                    "Google Apps Script email request was interrupted: " + e.getMessage()
            );
        } catch (Exception e) {
            System.err.println(
                    "Google Apps Script email sending failed: " + e.getMessage()
            );
        }
    }

    // GENERATE ONLINE MEETING LINK
    private void generateMeetingLink(Appointment appointment) {

        if (appointment.getMeetingRoomId() == null ||
                appointment.getMeetingRoomId().isBlank()) {

            String roomId = "YourDoctorNow-" +
                    UUID.randomUUID().toString().replace("-", "");

            appointment.setMeetingRoomId(roomId);
            appointment.setMeetingLink(
                    "https://meet.jit.si/" + roomId
            );
        }
    }

    // BUILD COMPLETE CLINIC ADDRESS
    private String buildClinicAddress(Doctor doctor) {
        List<String> parts = new ArrayList<>();

        addAddressPart(parts, doctor.getAddress());
        addAddressPart(parts, doctor.getCity());
        addAddressPart(parts, doctor.getState());
        addAddressPart(parts, doctor.getPincode());

        return parts.isEmpty()
                ? "Not provided"
                : String.join(", ", parts);
    }

    private void addAddressPart(List<String> parts, String value) {
        if (value != null && !value.isBlank()) {
            parts.add(value.trim());
        }
    }

    private String safeValue(String value) {
        return value == null || value.isBlank()
                ? "Not provided"
                : value;
    }

    private String offlineFeeText(Appointment appointment) {
        return appointment.getPaymentAmount() == null
                ? "Not available"
                : appointment.getPaymentAmount().toPlainString();
    }

    // GENERATE AVAILABLE DATES FOR NEXT 30 DAYS
    public List<String> getAvailableDates(Long doctorId) {
        List<String> availableDates = new ArrayList<>();

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElse(null);

        if (doctor == null) return availableDates;

        LocalDate today = LocalDate.now();

        for (int i = 0; i < BOOKING_WINDOW_DAYS; i++) {
            LocalDate date = today.plusDays(i);

            if (!isDoctorAvailableOnDay(
                    doctor.getAvailableDays(),
                    date.getDayOfWeek())) {
                continue;
            }

            if (!getAvailableSlots(
                    doctorId,
                    date.toString()).isEmpty()) {
                availableDates.add(date.toString());
            }
        }

        return availableDates;
    }

    // GENERATE AVAILABLE APPOINTMENT SLOTS
    public List<String> getAvailableSlots(
            Long doctorId,
            String date) {

        List<String> availableSlots = new ArrayList<>();

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElse(null);

        if (doctor == null || date == null || date.isBlank()) {
            return availableSlots;
        }

        try {
            LocalDate selectedDate = LocalDate.parse(date);
            LocalDate today = LocalDate.now();

            LocalDate lastBookingDate = today.plusDays(
                    BOOKING_WINDOW_DAYS - 1
            );

            if (selectedDate.isBefore(today) ||
                    selectedDate.isAfter(lastBookingDate)) {
                return availableSlots;
            }

            if (!isDoctorAvailableOnDay(
                    doctor.getAvailableDays(),
                    selectedDate.getDayOfWeek())) {
                return availableSlots;
            }

            LocalTime openingTime = parseTime(
                    doctor.getOpeningTime()
            );

            LocalTime closingTime = parseTime(
                    doctor.getClosingTime()
            );

            if (openingTime == null || closingTime == null ||
                    !closingTime.isAfter(openingTime)) {
                return availableSlots;
            }

            int duration = doctor.getAppointmentDuration() != null
                    ? doctor.getAppointmentDuration()
                    : 30;

            if (duration <= 0) return availableSlots;

            List<Appointment> bookedAppointments =
                    appointmentRepository.findByDoctorIdAndAppointmentDate(
                            doctorId,
                            date
                    );

            List<String> occupiedTimes = new ArrayList<>();

            for (Appointment appointment : bookedAppointments) {
                if (isAppointmentSlotOccupied(appointment)) {
                    occupiedTimes.add(normalizeAppointmentTime(
                            appointment.getAppointmentTime()
                    ));
                }
            }

            LocalTime slotTime = openingTime;

            while (!slotTime.plusMinutes(duration).isAfter(closingTime)) {
                String storageTime = slotTime.format(
                        STORAGE_TIME_FORMAT
                );

                boolean alreadyBooked = occupiedTimes.contains(
                        storageTime
                );

                boolean isFutureSlot = !selectedDate.equals(today) ||
                        slotTime.isAfter(LocalTime.now());

                if (!alreadyBooked && isFutureSlot) {
                    availableSlots.add(
                            slotTime.format(DISPLAY_TIME_FORMAT)
                    );
                }

                slotTime = slotTime.plusMinutes(duration);
            }

        } catch (DateTimeParseException e) {
            return availableSlots;
        }

        return availableSlots;
    }

    // CHECK DOCTOR WORKING DAY
    private boolean isDoctorAvailableOnDay(
            String availableDays,
            DayOfWeek selectedDay) {

        if (availableDays == null || availableDays.isBlank()) {
            return false;
        }

        String selectedDayName = selectedDay.name();

        return Arrays.stream(availableDays.split("[,;]"))
                .map(String::trim)
                .map(day -> day.toUpperCase(Locale.ROOT))
                .anyMatch(day ->
                        day.equals(selectedDayName) ||
                                day.equals(
                                        selectedDayName.substring(0, 3)
                                )
                );
    }

    // PARSE DOCTOR WORKING TIME
    private LocalTime parseTime(String time) {
        if (time == null || time.isBlank()) return null;

        String value = time.trim();

        try {
            return LocalTime.parse(value);
        } catch (DateTimeParseException ignored) {
        }

        try {
            return LocalTime.parse(
                    value,
                    DateTimeFormatter.ofPattern("HH:mm:ss")
            );
        } catch (DateTimeParseException ignored) {
        }

        try {
            return LocalTime.parse(
                    value.toUpperCase(Locale.ROOT),
                    DateTimeFormatter.ofPattern(
                            "h:mm a",
                            Locale.ENGLISH
                    )
            );
        } catch (DateTimeParseException ignored) {
        }

        return null;
    }

    // NORMALIZE APPOINTMENT TIME
    private String normalizeAppointmentTime(String time) {
        if (time == null || time.isBlank()) return "";

        LocalTime parsedTime = parseTime(time);

        if (parsedTime == null) return "";

        return parsedTime.format(STORAGE_TIME_FORMAT);
    }

    // GET PENDING APPOINTMENTS
    public List<Appointment> getPendingAppointments() {
        return appointmentRepository.findByStatus("PENDING");
    }

    // GET APPOINTMENT BY ID
    public Optional<Appointment> getAppointmentById(Long id) {
        return appointmentRepository.findById(id);
    }

    // ACCEPT APPOINTMENT
    @Transactional
    public Appointment acceptAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElse(null);

        if (appointment == null ||
                !"PENDING".equalsIgnoreCase(
                        appointment.getStatus())) {
            return null;
        }

        if ("ONLINE".equalsIgnoreCase(
                appointment.getConsultationType())) {

            if (!"PAID".equalsIgnoreCase(
                    appointment.getPaymentStatus())) {
                throw new IllegalArgumentException(
                        "This online appointment cannot be accepted before successful payment."
                );
            }

            generateMeetingLink(appointment);
        }

        if (!"ONLINE".equalsIgnoreCase(
                appointment.getConsultationType()) &&
                !"OFFLINE".equalsIgnoreCase(
                        appointment.getConsultationType())) {
            throw new IllegalArgumentException(
                    "Patient has not selected a consultation type yet."
            );
        }

        appointment.setStatus("ACCEPTED");

        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        Doctor doctor = doctorRepository.findById(
                savedAppointment.getDoctorId()
        ).orElse(null);

        if (doctor != null) {
            sendAppointmentAcceptedEmail(
                    savedAppointment,
                    doctor
            );
        }

        return savedAppointment;
    }

    // REJECT APPOINTMENT
    @Transactional
    public Appointment rejectAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElse(null);

        if (appointment == null ||
                !"PENDING".equalsIgnoreCase(
                        appointment.getStatus())) {
            return null;
        }

        appointment.setStatus("REJECTED");

        return appointmentRepository.save(appointment);
    }

    // GET PATIENT APPOINTMENTS
    public List<Appointment> getAppointmentsByPatient(String email) {
        return appointmentRepository.findByPatientEmail(email);
    }

    // GET DOCTOR APPOINTMENTS
    public List<Appointment> getDoctorAppointments(String doctorName) {
        return appointmentRepository.findByDoctorName(doctorName);
    }

    // CANCEL APPOINTMENT
    @Transactional
    public ApiResponse cancelAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElse(null);

        if (appointment == null) {
            return new ApiResponse(
                    false,
                    "Appointment not found"
            );
        }

        if ("CANCELLED".equalsIgnoreCase(
                appointment.getStatus())) {
            return new ApiResponse(
                    false,
                    "Appointment is already cancelled"
            );
        }

        if ("REJECTED".equalsIgnoreCase(
                appointment.getStatus())) {
            return new ApiResponse(
                    false,
                    "Rejected appointments cannot be cancelled"
            );
        }

        if ("ACCEPTED".equalsIgnoreCase(
                appointment.getStatus())) {
            return new ApiResponse(
                    false,
                    "Accepted appointments cannot be cancelled"
            );
        }

        appointment.setStatus("CANCELLED");

        appointmentRepository.save(appointment);

        return new ApiResponse(
                true,
                "Appointment cancelled successfully"
        );
    }

    // PATIENT DASHBOARD
    public PatientDashboardDTO getPatientDashboard(String email) {
        List<Appointment> appointments =
                appointmentRepository.findByPatientEmail(email);

        PatientDashboardDTO dashboard =
                new PatientDashboardDTO();

        if (!appointments.isEmpty()) {
            dashboard.setPatientName(
                    appointments.get(0).getPatientName()
            );
        }

        dashboard.setTotalAppointments(appointments.size());

        int pending = 0;
        int accepted = 0;
        int rejected = 0;
        int cancelled = 0;

        for (Appointment appointment : appointments) {
            String status = appointment.getStatus();

            if ("PENDING".equals(status)) {
                pending++;
            } else if ("ACCEPTED".equals(status)) {
                accepted++;
            } else if ("REJECTED".equals(status)) {
                rejected++;
            } else if ("CANCELLED".equals(status)) {
                cancelled++;
            }
        }

        dashboard.setPendingAppointments(pending);
        dashboard.setAcceptedAppointments(accepted);
        dashboard.setRejectedAppointments(rejected);
        dashboard.setCancelledAppointments(cancelled);

        return dashboard;
    }
}