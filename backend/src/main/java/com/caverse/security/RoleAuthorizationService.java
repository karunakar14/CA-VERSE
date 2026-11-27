package com.caverse.security;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RoleAuthorizationService {
    private static final Set<String> DATA = Set.of("clients", "services", "quotations", "invoices", "payments", "bank-accounts", "compliance", "tasks", "documents", "notifications", "settings", "users");
    private static final Set<String> ACCOUNTANT = Set.of("clients", "quotations", "invoices", "payments", "bank-accounts", "compliance", "tasks", "documents");
    private static final Set<String> STAFF = Set.of("compliance", "tasks", "documents");
    private static final Set<String> AUDITOR_READ = Set.of("clients", "services", "quotations", "invoices", "payments", "bank-accounts", "compliance", "tasks", "documents", "notifications");
    private final JdbcTemplate jdbc;
    public RoleAuthorizationService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public void require(String resource, HttpMethod method, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) deny();
        String authority = auth.getAuthorities().stream().map(a -> a.getAuthority()).findFirst().orElse("");
        String role = authority.startsWith("ROLE_") ? authority.substring(5) : "";
        boolean read = method == HttpMethod.GET || method == HttpMethod.HEAD;
        boolean allowed = switch (role) {
            case "SUPER_ADMIN" -> DATA.contains(resource);
            case "CA_PARTNER" -> DATA.contains(resource) && (!resource.equals("users") || read);
            case "ACCOUNTANT" -> read ? DATA.contains(resource) && !resource.equals("users") && !resource.equals("settings") : ACCOUNTANT.contains(resource);
            case "AUDITOR" -> read && AUDITOR_READ.contains(resource);
            case "STAFF" -> read ? Set.of("clients", "services", "compliance", "tasks", "documents", "notifications").contains(resource) : STAFF.contains(resource);
            case "CLIENT_PORTAL" -> read && Set.of("clients", "services", "invoices", "payments", "documents").contains(resource) && clientId(auth) != null;
            default -> false;
        };
        if (!allowed) deny();
    }

    public boolean isClientPortal(Authentication auth) {
        return auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_CLIENT_PORTAL"));
    }

    public String clientId(Authentication auth) {
        if (auth == null) return null;
        List<String> ids = jdbc.query("select client_id from auth_users where lower(email)=lower(?)", (rs, row) -> rs.getString(1), auth.getName());
        return ids.isEmpty() ? null : ids.get(0);
    }

    public boolean ownsClientRecord(JsonNode row, Authentication auth) {
        String id = clientId(auth);
        if (id == null) return false;
        if (row.path("id").asText().equals(id) || row.path("clientId").asText().equals(id)) return true;
        long numeric;
        try { numeric = Long.parseLong(id.replaceFirst("^CL-", "")); }
        catch (NumberFormatException exception) { return false; }
        List<String> names = jdbc.query("select name, firm_name from clients where id=?", (rs, index) -> {
            String firm = rs.getString("firm_name");
            return firm == null || firm.isBlank() ? rs.getString("name") : firm;
        }, numeric);
        return names.stream().anyMatch(name -> name.equalsIgnoreCase(row.path("client").asText()));
    }

    private void deny() { throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Your role does not allow this action"); }
}
