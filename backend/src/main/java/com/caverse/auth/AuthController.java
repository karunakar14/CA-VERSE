package com.caverse.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final JdbcTemplate jdbc;

    public AuthController(AuthenticationManager authenticationManager, JdbcTemplate jdbc) {
        this.authenticationManager = authenticationManager;
        this.jdbc = jdbc;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        try {
            Authentication authenticated = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(request.email().trim(), request.password()));
            return response(authenticated);
        } catch (org.springframework.security.core.AuthenticationException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
    }

    @GetMapping("/me")
    public AuthResponse me(Authentication authentication) {
        return response(authentication);
    }

    private AuthResponse response(Authentication auth) {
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
                    return new AuthResponse(auth.getName(), rs.getString("name"), role, rs.getString("client_id"));
                }, auth.getName().toLowerCase(Locale.ROOT));
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record AuthResponse(String email, String name, String role, String clientId) {}
}
