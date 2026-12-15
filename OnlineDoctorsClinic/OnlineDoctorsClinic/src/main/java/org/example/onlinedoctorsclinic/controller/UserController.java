package org.example.onlinedoctorsclinic.controller;


import jakarta.validation.Valid;
import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.dto.ChangePasswordDTO;
import org.example.onlinedoctorsclinic.dto.UserProfileDTO;
import org.example.onlinedoctorsclinic.entity.User;
import org.example.onlinedoctorsclinic.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "https://online-doctors-clinic.pages.dev"})
@RequestMapping("/users")
public class UserController {

        @Autowired
        private UserService userService;

        @PostMapping("/register")
        public ApiResponse registerUser(@Valid @RequestBody User user) {
            return userService.registerUser(user);
        }
        @PostMapping("/login")
        public ApiResponse loginUser(@RequestBody User user) {
        return userService.loginUser(user.getEmail(), user.getPassword());
    }


    @GetMapping("/profile/{email}")
    public UserProfileDTO getUserProfile(@PathVariable String email) {

        return userService.getUserProfile(email);

    }

    @PutMapping("/update")
    public ApiResponse updateUserProfile(@RequestBody UserProfileDTO dto) {

        return userService.updateUserProfile(dto);

    }


    @PostMapping("/change-password")
    public ApiResponse changePassword(@RequestBody ChangePasswordDTO dto) {
        return userService.changePassword(dto);
    }
    }


