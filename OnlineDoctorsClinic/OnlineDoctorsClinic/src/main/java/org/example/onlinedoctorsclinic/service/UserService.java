package org.example.onlinedoctorsclinic.service;

import org.example.onlinedoctorsclinic.dto.ApiResponse;
import org.example.onlinedoctorsclinic.dto.ChangePasswordDTO;
import org.example.onlinedoctorsclinic.dto.UserProfileDTO;
import org.example.onlinedoctorsclinic.entity.User;
import org.example.onlinedoctorsclinic.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    // Register User
    public ApiResponse registerUser(User user) {

        if (userRepository.findByEmail(user.getEmail()) != null) {
            return new ApiResponse(false, "Email already exists");
        }

        if (userRepository.findByPhone(user.getPhone()) != null) {
            return new ApiResponse(false, "Phone number already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        userRepository.save(user);

        return new ApiResponse(true, "User Registered Successfully");
    }

    // Login User
    public ApiResponse loginUser(String email, String password) {

        User user = userRepository.findByEmail(email);

        if (user == null) {
            return new ApiResponse(false, "Email does not exist");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return new ApiResponse(false, "Incorrect password");
        }

        UserProfileDTO dto = new UserProfileDTO();
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());

        return new ApiResponse(true, "Login Successful", dto);
    }

    // Get User Profile
    public UserProfileDTO getUserProfile(String email) {

        User user = userRepository.findByEmail(email);

        if (user == null) {
            return null;
        }

        UserProfileDTO dto = new UserProfileDTO();
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());

        return dto;
    }

    // Update User Profile
    public ApiResponse updateUserProfile(UserProfileDTO dto) {

        // Find user using their current email
        User user = userRepository.findByEmail(dto.getCurrentEmail());

        if (user == null) {
            return new ApiResponse(false, "User not found");
        }

        // Check duplicate email
        User existingEmail = userRepository.findByEmail(dto.getEmail());

        if (existingEmail != null &&
                !existingEmail.getId().equals(user.getId())) {

            return new ApiResponse(false, "Email already exists");
        }

        // Check duplicate phone
        User existingPhone = userRepository.findByPhone(dto.getPhone());

        if (existingPhone != null &&
                !existingPhone.getId().equals(user.getId())) {

            return new ApiResponse(false, "Phone number already exists");
        }

        // Update profile details
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());

        userRepository.save(user);

        return new ApiResponse(true, "Profile Updated Successfully");
    }

    // Change Password
    public ApiResponse changePassword(ChangePasswordDTO dto) {

        User user = userRepository.findByEmail(dto.getEmail());

        if (user == null) {
            return new ApiResponse(false, "User not found");
        }

        if (!passwordEncoder.matches(
                dto.getOldPassword(), user.getPassword())) {

            return new ApiResponse(false, "Old Password is Incorrect");
        }

        user.setPassword(
                passwordEncoder.encode(dto.getNewPassword()));

        userRepository.save(user);

        return new ApiResponse(true, "Password Changed Successfully");
    }
}