package com.clinic;

import com.clinic.entity.User;
import com.clinic.enums.Role;
import com.clinic.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Create default ADMIN user if not exists
        if (!userRepository.existsByEmail("admin@clinic.com")) {
            User admin = User.builder()
                    .name("Admin")
                    .email("admin@clinic.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            System.out.println("========================================");
            System.out.println("  Default admin created:");
            System.out.println("  Email   : admin@clinic.com");
            System.out.println("  Password: admin123");
            System.out.println("========================================");
        }
    }
}
