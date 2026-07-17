package com.example.demo.config;

import com.example.demo.entity.Admin;
import com.example.demo.repository.AdminRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private static final String DEFAULT_ADMIN_EMAIL = "admin@gmail.com";
    private static final String DEFAULT_ADMIN_PASSWORD = "admin123";

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseInitializer(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        Admin existingAdmin = adminRepository.findByEmail(DEFAULT_ADMIN_EMAIL).orElse(null);
        if (existingAdmin == null) {
            Admin admin = new Admin();
            admin.setName("EnerVision Admin");
            admin.setEmail(DEFAULT_ADMIN_EMAIL);
            admin.setPassword(passwordEncoder.encode(DEFAULT_ADMIN_PASSWORD));
            admin.setRole("ADMIN");
            adminRepository.save(admin);
        } else {
            existingAdmin.setPassword(passwordEncoder.encode(DEFAULT_ADMIN_PASSWORD));
            adminRepository.save(existingAdmin);
        }
        System.out.println("[EnerVision] System admin configured: " + DEFAULT_ADMIN_EMAIL + " / " + DEFAULT_ADMIN_PASSWORD);
    }
}
