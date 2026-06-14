package com.campusflow.registration.config;

import com.campusflow.registration.model.Role;
import com.campusflow.registration.model.User;
import com.campusflow.registration.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DefaultAccountSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DefaultAccountSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        upsertAccount("System Admin", "admin@college.edu", "Admin@123", Role.ADMIN);
        upsertAccount("Demo Student", "student@college.edu", "Student@123", Role.STUDENT);
    }

    private void upsertAccount(String fullName, String email, String password, Role role) {
        User user = userRepository.findByEmailIgnoreCase(email).orElseGet(User::new);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        userRepository.save(user);
    }
}
