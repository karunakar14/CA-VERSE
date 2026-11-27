package com.caverse.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.Locale;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthAccountService {
    private static final Set<String> ROLES = Set.of("SUPER ADMIN", "CA PARTNER", "ACCOUNTANT", "AUDITOR", "STAFF", "CLIENT PORTAL");
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    public AuthAccountService(JdbcTemplate jdbc, PasswordEncoder encoder) { this.jdbc = jdbc; this.encoder = encoder; }

    public void create(JsonNode publicUser) {
        String password = password(publicUser, true);
        validate(publicUser);
        jdbc.update("insert into auth_users(email,name,password_hash,app_role,status,client_id) values(?,?,?,?,?,?)",
                value(publicUser,"email"), value(publicUser,"name"), encoder.encode(password), role(publicUser), value(publicUser,"status"), clientId(publicUser));
    }

    public void update(JsonNode oldUser, JsonNode newUser) {
        validate(newUser);
        String newEmail = value(newUser,"email");
        String password = password(newUser, false);
        String sql = password == null
                ? "update auth_users set email=?,name=?,app_role=?,status=?,client_id=? where lower(email)=lower(?)"
                : "update auth_users set email=?,name=?,password_hash=?,app_role=?,status=?,client_id=? where lower(email)=lower(?)";
        int updated;
        if (password == null) updated = jdbc.update(sql, newEmail, value(newUser,"name"), role(newUser), value(newUser,"status"), clientId(newUser), value(oldUser,"email"));
        else updated = jdbc.update(sql, newEmail, value(newUser,"name"), encoder.encode(password), role(newUser), value(newUser,"status"), clientId(newUser), value(oldUser,"email"));
        if (updated == 0) {
            if (password == null) throw new ResponseStatusException(HttpStatus.CONFLICT, "This user has no login account; set a temporary password to activate it");
            jdbc.update("insert into auth_users(email,name,password_hash,app_role,status,client_id) values(?,?,?,?,?,?)",
                    newEmail, value(newUser,"name"), encoder.encode(password), role(newUser), value(newUser,"status"), clientId(newUser));
        }
    }

    public void delete(JsonNode user) {
        jdbc.update("delete from auth_users where lower(email)=lower(?)", value(user,"email"));
    }

    public List<AssigneeOption> assignableUsers() {
        return jdbc.query("select name, app_role from auth_users where status='Active' " +
                        "and app_role in ('CA_PARTNER','AUDITOR','STAFF','ACCOUNTANT') order by name",
                (rs, row) -> new AssigneeOption(rs.getString("name"), rs.getString("app_role")));
    }

    public void stripPassword(ObjectNode user) {
        JsonNode password = user.remove("password");
        if (password != null && !password.isNull() && !password.asText().isBlank()) {
            throw new IllegalStateException("Password should be handled before public user payload serialization");
        }
    }

    private void validate(JsonNode user) {
        String role = value(user,"role").toUpperCase(Locale.ROOT).replace('_', ' ');
        if (!ROLES.contains(role)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown user role");
        if (role.equals("CLIENT PORTAL") && clientId(user) == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assign a client to a client portal user");
        if (clientId(user) != null) {
            Integer exists = jdbc.queryForObject("select count(*) from clients where id=?", Integer.class,
                    Long.parseLong(clientId(user).replaceFirst("^CL-", "")));
            if (exists == null || exists == 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assigned client does not exist");
        }
    }
    private String role(JsonNode user) { return value(user,"role").toUpperCase(Locale.ROOT).replace(' ', '_'); }
    private String clientId(JsonNode user) { String id = value(user,"clientId"); return id.isBlank() ? null : id; }
    private String value(JsonNode node, String key) { return node.path(key).asText("").trim(); }
    private String password(JsonNode user, boolean required) {
        JsonNode node = user.get("password");
        if (node == null || node.isNull() || node.asText().isBlank()) {
            if (required) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A temporary password is required when inviting a user");
            return null;
        }
        String password = node.asText();
        if (password.length() < 8) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters");
        return password;
    }

    public record AssigneeOption(String name, String role) {}
}
