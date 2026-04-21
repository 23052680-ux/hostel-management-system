package com.hostel.service;

import com.hostel.dto.AuthRequest;
import com.hostel.dto.AuthResponse;
import com.hostel.dto.UserRequest;
import com.hostel.entity.User;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final UserDetailsService userDetailsService;

    public AuthResponse register(UserRequest request) {
        System.err.println("=== REGISTER START ===");
        try {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new ResourceNotFoundException("Email already exists");
            }

            User.Role role = User.Role.STUDENT;
            try {
                role = User.Role.valueOf(request.getRole().toUpperCase());
            } catch (Exception e) {
                role = User.Role.STUDENT;
            }

            User user = new User();
            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setRole(role);

            System.err.println("Saving user to database...");
            user = userRepository.save(user);
            System.err.println("User saved with ID: " + user.getUserId());

            System.err.println("Loading user details...");
            UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

            System.err.println("Generating token...");
            String token = jwtService.generateToken(userDetails);

            System.err.println("Trying to send email...");
            try {
                emailService.sendWelcomeEmail(user.getEmail(), user.getName());
            } catch (Exception e) {
                System.err.println("Email sending failed (expected): " + e.getMessage());
            }

            System.err.println("=== REGISTER END ===");
            return new AuthResponse(token, "Registration successful", user.getUserId(), user.getRole().name(), user.getName());
        } catch (Exception e) {
            System.err.println("=== REGISTER ERROR ===");
            e.printStackTrace(System.err);
            throw e;
        }
    }

    public AuthResponse login(AuthRequest request) {
        System.err.println("=== LOGIN START ===");
        System.err.println("Email: " + request.getEmail());
        System.err.println("Password length: " + (request.getPassword() != null ? request.getPassword().length() : 0));

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
            System.err.println("Authentication successful");
        } catch (Exception e) {
            System.err.println("Authentication failed: " + e.getMessage());
            e.printStackTrace(System.err);
            throw new BadCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        System.err.println("User found: " + user.getEmail());

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails);

        System.err.println("Token generated");
        System.err.println("=== LOGIN END ===");

        return new AuthResponse(token, "Login successful", user.getUserId(), user.getRole().name(), user.getName());
    }
}