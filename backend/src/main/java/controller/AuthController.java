package controller;

import model.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@CrossOrigin(origins = "http://localhost:5174")
@RequestMapping("/api/auth")
public class AuthController {

    private final Map<String, User> usersByEmail = new ConcurrentHashMap<>();
    private final AtomicInteger idGenerator = new AtomicInteger(1);

    public AuthController() {
        // Demo user for instant testing
        String demoEmail = "tolu@eventapp.com";
        usersByEmail.put(demoEmail, new User(
                idGenerator.getAndIncrement(),
                "Tolu Olaleru",
                demoEmail,
                hashPassword("Password123")
        ));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User request) {
        if (request.getFullName() == null || request.getFullName().trim().isEmpty() ||
            request.getEmail() == null || request.getEmail().trim().isEmpty() ||
            request.getPassword() == null || request.getPassword().length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Full name, valid email, and a password (min 6 characters) are required."));
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (usersByEmail.containsKey(normalizedEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account with this email already exists."));
        }

        User created = new User(
                idGenerator.getAndIncrement(),
                request.getFullName().trim(),
                normalizedEmail,
                hashPassword(request.getPassword())
        );
        usersByEmail.put(normalizedEmail, created);

        return ResponseEntity.status(HttpStatus.CREATED).body(buildAuthResponse(created));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required."));
        }

        User existing = usersByEmail.get(email.trim().toLowerCase());
        if (existing == null || !existing.getPassword().equals(hashPassword(password))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password."));
        }

        return ResponseEntity.ok(buildAuthResponse(existing));
    }

    private Map<String, Object> buildAuthResponse(User user) {
        Map<String, Object> response = new HashMap<>();
        response.put("token", UUID.randomUUID().toString());
        response.put("user", Map.of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "email", user.getEmail()
        ));
        return response;
    }

    private String hashPassword(String rawPassword) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(rawPassword.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(encoded);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}