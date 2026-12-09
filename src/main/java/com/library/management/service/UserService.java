
package com.library.management.service;

import com.library.management.entity.User;
import com.library.management.enums.Role;

import java.util.Optional;

public interface UserService {

    User createUser(
        String fullName,
        String email,
        String rawPassword,
        Role role
    );

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
