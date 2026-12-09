
package com.library.management.service.impl;

import com.library.management.entity.User;
import com.library.management.enums.Role;
import com.library.management.repository.UserRepository;
import com.library.management.service.UserService;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @Override
    public User createUser(
            String fullName,
            String email,
            String rawPassword,
            Role role) {

        // Check duplicate email
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                "Email already exists."
            );
        }

        // Create User entity
        User user = new User();

        user.setFullName(fullName);
        user.setEmail(email);

        // Encrypt password
        user.setPassword(
            passwordEncoder.encode(rawPassword)
        );

        user.setRole(role);
        user.setEnabled(true);

        // Set timestamps
        LocalDateTime now = LocalDateTime.now();

        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        return userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }
}
