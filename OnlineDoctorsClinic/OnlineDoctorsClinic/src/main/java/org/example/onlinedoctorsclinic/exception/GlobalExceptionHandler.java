//Entity validation checks whether the input is correct, and GlobalExceptionHandler decides how to send validation errors back to the frontend.


package org.example.onlinedoctorsclinic.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationException(
            MethodArgumentNotValidException ex) {

        Map<String, String> errors = new HashMap<>();

        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }

        Map<String, Object> response = new HashMap<>();

        response.put("success", false);
        response.put("errors", errors);

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

}


//GlobalExceptionHandler.java is used for centralized exception handling in my Spring Boot project.
//
//I have used the @RestControllerAdvice annotation so that exceptions from REST controllers can be handled in one common class.
//
//In this file, I have used @ExceptionHandler to handle MethodArgumentNotValidException, which occurs when request data fails validation.
//
//The method collects field-specific validation errors using FieldError and stores them in a HashMap. It then creates a response containing success=false and the validation errors.
//
//Finally, it returns the response with HTTP 400 BAD_REQUEST using ResponseEntity.
//
//This helps my application send clear and structured validation error messages to the frontend instead of exposing unhandled errors.