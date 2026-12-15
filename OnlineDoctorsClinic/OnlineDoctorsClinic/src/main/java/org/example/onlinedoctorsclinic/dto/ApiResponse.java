package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApiResponse {

    private boolean success;
    private String message;
    private Object data;

    public ApiResponse(boolean success, String message) {
        this.success = success;
        this.message = message;
    }

    public ApiResponse(boolean success, String message, Object data) {
        this.success = success;
        this.message = message;
        this.data = data;
    }

}

// ApiResponse is a DTO class that standardizes the response format between the backend and frontend. It contains three fields: success, message, and data. This helps the frontend easily understand whether an operation succeeded, display the appropriate message, and receive additional information when required
//DTO stands for Data Transfer Object. A DTO is a class that is used to transfer data between the client (Postman/React) and the server (Spring Boot).
//It helps send only the required information instead of the entire entity, improving security, reducing unnecessary data transfer, and making APIs cleaner and easier to use.