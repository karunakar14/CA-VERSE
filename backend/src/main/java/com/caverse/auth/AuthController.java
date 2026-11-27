package com.caverse.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private final AuthenticationManager authenticationManager;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final EmailOtpService otpService;

    public AuthController(AuthenticationManager authenticationManager, JdbcTemplate jdbc,
                          PasswordEncoder passwordEncoder, EmailOtpService otpService) {
        this.authenticationManager = authenticationManager;
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.otpService = otpService;
    }

    @PostMapping("/login")
    public EmailOtpService.LoginChallenge login(@Valid @RequestBody LoginRequest request) {
        try {
            Authentication authenticated = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(request.email().trim(), request.password()));
            return otpService.sendLoginCode(authenticated.getName());
        } catch (org.springframework.security.core.AuthenticationException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
    }

    @PostMapping("/login/verify")
    public AuthResponse verifyLogin(@Valid @RequestBody LoginOtpRequest request) {
        return response(otpService.verifyLoginCode(request.challengeId(), request.code()));
    }

    @PostMapping("/login/resend")
    public EmailOtpService.LoginChallenge resendLogin(@Valid @RequestBody ResendOtpRequest request) {
        return otpService.resendLoginCode(request.challengeId());
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        try {
            otpService.sendPasswordResetCodeIfAccountExists(request.email());
        } catch (RuntimeException exception) {
            // Keep the response identical whether the account exists or mail delivery is unavailable.
            log.warn("Password reset code could not be sent");
        }
        return ResponseEntity.accepted().body(new MessageResponse("If the account is active, a verification code will arrive by email."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetForgottenPassword(@Valid @RequestBody PasswordResetRequest request) {
        otpService.resetPassword(request.email(), request.code(), request.newPassword(), passwordEncoder);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public AuthResponse me(Authentication authentication) {
        return response(authentication.getName());
    }

    @PutMapping("/users/{email}/password")
    public ResponseEntity<Void> resetPassword(@PathVariable String email, @Valid @RequestBody PasswordRequest request,
                                              Authentication authentication) {
        boolean isSuperAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_SUPER_ADMIN"));
        if (!isSuperAdmin) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a Super Admin can reset another user's password");
        int updated = jdbc.update("update auth_users set password_hash=? where lower(email)=lower(?)",
                passwordEncoder.encode(request.password()), email);
        if (updated == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User login account not found");
        return ResponseEntity.noContent().build();
    }

    private AuthResponse response(String email) {
        return jdbc.query("select name, app_role, client_id from auth_users where lower(email)=lower(?) and status='Active'",
                rs -> {
                    if (!rs.next()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is inactive");
                    String role = switch (rs.getString("app_role")) {
                        case "SUPER_ADMIN" -> "Super Admin";
                        case "CA_PARTNER" -> "CA Partner";
                        case "ACCOUNTANT" -> "Accountant";
                        case "AUDITOR" -> "Auditor";
                        case "STAFF" -> "Staff";
                        case "CLIENT_PORTAL" -> "Client Portal";
                        default -> throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unknown role");
                    };
                    return new AuthResponse(email, rs.getString("name"), role, rs.getString("client_id"));
                }, email.toLowerCase(Locale.ROOT));
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record LoginOtpRequest(@NotBlank String challengeId, @NotBlank @Pattern(regexp = "[0-9]{6}") String code) {}
    public record ResendOtpRequest(@NotBlank String challengeId) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record PasswordResetRequest(@NotBlank @Email String email,
                                       @NotBlank @Pattern(regexp = "[0-9]{6}") String code,
                                       @NotBlank @Size(min = 8) String newPassword) {}
    public record PasswordRequest(@NotBlank @Size(min = 8) String password) {}
    public record MessageResponse(String message) {}
    public record AuthResponse(String email, String name, String role, String clientId) {}
}
