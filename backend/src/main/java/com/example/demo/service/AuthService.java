package com.example.demo.service;

import com.example.demo.dto.AuthRequest;
import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.AdminRegisterRequest;
import com.example.demo.dto.UserRegisterRequest;
import com.example.demo.entity.Admin;
import com.example.demo.entity.User;
import com.example.demo.repository.AdminRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
public class AuthService {

    private static final String DEFAULT_ADMIN_EMAIL = "admin@gmail.com";
    private static final String DEFAULT_ADMIN_PASSWORD = "admin123";
    private static final Pattern PHONE_PATTERN = Pattern.compile("^\\+\\d{1,3}\\d{6,14}$");
    private static final Pattern PASSWORD_PATTERN = Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).+$");

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(UserRepository userRepository, AdminRepository adminRepository,
                       PasswordEncoder passwordEncoder, JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public User registerUser(UserRegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String normalizedPhone = request.getPhone().trim();

        if (userRepository.existsByEmail(normalizedEmail) || adminRepository.existsByEmail(normalizedEmail)) {
            throw new RuntimeException("Email already registered");
        }

        if (!PHONE_PATTERN.matcher(normalizedPhone).matches()) {
            throw new RuntimeException("Phone number must include country code and at least 10 digits");
        }

        if (request.getPassword().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters");
        }

        if (!PASSWORD_PATTERN.matcher(request.getPassword()).matches()) {
            throw new RuntimeException("Password must include uppercase, lowercase, number and special character");
        }

        if (userRepository.findAll().stream().anyMatch(user -> passwordEncoder.matches(request.getPassword(), user.getPassword())) ||
                adminRepository.findAll().stream().anyMatch(admin -> passwordEncoder.matches(request.getPassword(), admin.getPassword()))) {
            throw new RuntimeException("Choose a different password");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(normalizedPhone);
        user.setRole("USER");

        return userRepository.save(user);
    }

    public Admin registerAdmin(AdminRegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail) || adminRepository.existsByEmail(normalizedEmail)) {
            throw new RuntimeException("Email already registered");
        }

        Admin admin = new Admin();
        admin.setName(request.getName().trim());
        admin.setEmail(normalizedEmail);
        admin.setPassword(passwordEncoder.encode(request.getPassword()));
        admin.setRole("ADMIN");

        return adminRepository.save(admin);
    }

    public AuthResponse authenticateUser(AuthRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getName(), user.getRole());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole());
    }

    public AuthResponse authenticateAdmin(AuthRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (DEFAULT_ADMIN_EMAIL.equals(normalizedEmail) && DEFAULT_ADMIN_PASSWORD.equals(request.getPassword())) {
            Admin defaultAdmin = adminRepository.findByEmail(normalizedEmail).orElseGet(() -> {
                Admin admin = new Admin();
                admin.setName("EnerVision Admin");
                admin.setEmail(normalizedEmail);
                admin.setPassword(passwordEncoder.encode(DEFAULT_ADMIN_PASSWORD));
                admin.setRole("ADMIN");
                return adminRepository.save(admin);
            });
            String token = tokenProvider.generateToken(defaultAdmin.getId(), defaultAdmin.getEmail(), defaultAdmin.getName(), defaultAdmin.getRole());
            return new AuthResponse(token, defaultAdmin.getId(), defaultAdmin.getName(), defaultAdmin.getEmail(), defaultAdmin.getRole());
        }

        Admin admin = adminRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = tokenProvider.generateToken(admin.getId(), admin.getEmail(), admin.getName(), admin.getRole());
        return new AuthResponse(token, admin.getId(), admin.getName(), admin.getEmail(), admin.getRole());
    }
}
