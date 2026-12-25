package com.ecommerce.userservice.service;

import com.ecommerce.userservice.dto.LoginRequest;
import com.ecommerce.userservice.entity.User;
import com.ecommerce.userservice.exception.UserNotFoundException;
import com.ecommerce.userservice.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository repository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public User registerUser(User user) {
        if (repository.existsByEmailIgnoreCase(user.getEmail())) {
            throw new IllegalArgumentException("An account with this email already exists");
        }
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }
        user.setEmail(user.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        if (user.getRole() == null || user.getRole().isBlank()) {
            user.setRole("CUSTOMER");
        }
        return repository.save(user);
    }

    public User login(LoginRequest request) {
        User user = repository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        String stored = user.getPassword();
        boolean matched;
        // Support BCrypt hashes as well as plain sample SQL rows inserted manually
        if (stored != null && stored.startsWith("$2")) {
            matched = passwordEncoder.matches(request.getPassword(), stored);
        } else {
            matched = stored != null && stored.equals(request.getPassword());
        }

        if (!matched) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return user;
    }

    public List<User> getAllUsers() {
        return repository.findAll();
    }

    public User getUserById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
    }

    public User updateUser(Long id, User updated) {
        User existing = getUserById(id);
        existing.setName(updated.getName());
        existing.setPhone(updated.getPhone());
        existing.setAddress(updated.getAddress());
        if (updated.getEmail() != null && !updated.getEmail().isBlank()
                && !updated.getEmail().equalsIgnoreCase(existing.getEmail())) {
            if (repository.existsByEmailIgnoreCase(updated.getEmail())) {
                throw new IllegalArgumentException("That email is already used by another account");
            }
            existing.setEmail(updated.getEmail().trim().toLowerCase());
        }
        if (updated.getPassword() != null && !updated.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(updated.getPassword()));
        }
        return repository.save(existing);
    }

    public void deleteUser(Long id) {
        User existing = getUserById(id);
        repository.delete(existing);
    }
}
