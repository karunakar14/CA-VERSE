package com.caverse.seed;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class MockDataSeeder implements ApplicationRunner {
    private static final List<String> RESOURCES = List.of("services", "quotations", "invoices", "payments",
            "bank-accounts", "compliance", "tasks", "users", "notifications", "documents", "settings");
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;
    private final String demoPassword;
    private final String credentialsFile;

    public MockDataSeeder(JdbcTemplate jdbc, ObjectMapper mapper, PasswordEncoder passwordEncoder,
                          @Value("${app.seed.mock-data:true}") boolean enabled,
                          @Value("${app.seed.demo-password:}") String demoPassword,
                          @Value("${app.seed.credentials-file:seed-credentials.txt}") String credentialsFile) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
        this.demoPassword = demoPassword;
        this.credentialsFile = credentialsFile;
    }

    @Override @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (!enabled) return;
        Integer alreadySeeded = jdbc.queryForObject("select count(*) from app_seed_history where seed_key='mock-data-v1'", Integer.class);
        if (alreadySeeded != null && alreadySeeded > 0) return;
        JsonNode seed;
        try (InputStream input = new ClassPathResource("db/seed/mock-data.json").getInputStream()) {
            seed = mapper.readTree(input);
        }
        seedClients(seed.path("clients"));
        for (String resource : RESOURCES) seedResource(resource, seed.path(resource));
        seedAccounts(seed.path("users"));
        jdbc.update("insert into app_seed_history(seed_key) values('mock-data-v1')");
    }

    private void seedClients(JsonNode clients) {
        for (JsonNode client : clients) {
            long id = Long.parseLong(text(client, "id").replace("CL-", ""));
            Integer exists = jdbc.queryForObject("select count(*) from clients where id=? or pan=?", Integer.class, id, text(client, "pan"));
            if (exists != null && exists > 0) continue;
            jdbc.update("insert into clients(id,client_type,frequency,name,firm_name,gstin,pan,email,mobile,city,state,assigned_to,status,created_at) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    id, text(client, "clientType"), nullableText(client, "frequency"), text(client, "name"),
                    nullableText(client, "firmName"), nullableText(client, "gstin"), text(client, "pan"),
                    text(client, "email"), text(client, "mobile"), text(client, "city"), text(client, "state"),
                    text(client, "assignedTo"), text(client, "status").toUpperCase(Locale.ROOT), LocalDate.parse(text(client, "createdAt")));
            for (JsonNode doc : client.path("documents")) jdbc.update(
                    "insert into client_documents(client_id,document_id,name,type,uploaded_at,size_kb) values(?,?,?,?,?,?)",
                    id, text(doc,"id"), text(doc,"name"), text(doc,"type"), LocalDate.parse(text(doc,"uploadedAt")), doc.path("sizeKb").asInt());
            for (JsonNode service : client.path("services")) jdbc.update(
                    "insert into client_services(client_id,assignment_id,service,notes) values(?,?,?,?)",
                    id, text(service,"id"), text(service,"service"), nullableText(service,"notes"));
        }
    }

    private void seedResource(String resource, JsonNode rows) throws Exception {
        long max = 0;
        for (JsonNode row : rows) {
            String id = text(row, "id");
            Integer exists = jdbc.queryForObject("select count(*) from resource_records where resource=? and public_id=?", Integer.class, resource, id);
            if (exists == null || exists == 0) jdbc.update("insert into resource_records(resource,public_id,payload) values(?,?,cast(? as json))", resource, id, mapper.writeValueAsString(row));
            max = Math.max(max, trailingNumber(id));
        }
        if (max > 0) jdbc.update("insert into resource_sequences(resource,next_value) values(?,?) " +
                "on duplicate key update next_value=greatest(next_value,values(next_value))", resource, max);
    }

    private void seedAccounts(JsonNode users) throws Exception {
        List<String> credentials = new ArrayList<>();
        SecureRandom random = new SecureRandom();
        for (JsonNode user : users) {
            String email = text(user, "email");
            Integer exists = jdbc.queryForObject("select count(*) from auth_users where lower(email)=lower(?)", Integer.class, email);
            if (exists != null && exists > 0) continue;
            String password = demoPassword.isBlank() ? randomPassword(random) : demoPassword;
            jdbc.update("insert into auth_users(email,name,password_hash,app_role,status) values(?,?,?,?,?)", email,
                    text(user,"name"), passwordEncoder.encode(password), text(user,"role").toUpperCase(Locale.ROOT).replace(' ', '_'),
                    text(user,"status"));
            credentials.add(email + "\t" + password + "\t" + text(user,"role") + "\t" + text(user,"status"));
        }
        if (!credentials.isEmpty()) {
            Path path = Path.of(credentialsFile);
            Files.createDirectories(path.toAbsolutePath().getParent());
            String header = Files.exists(path) ? "" : "email\tpassword\trole\tstatus\n";
            Files.writeString(path, header + String.join("\n", credentials) + "\n", StandardCharsets.UTF_8,
                    java.nio.file.StandardOpenOption.CREATE, java.nio.file.StandardOpenOption.APPEND);
            try { Files.setPosixFilePermissions(path, java.nio.file.attribute.PosixFilePermissions.fromString("rw-------")); }
            catch (UnsupportedOperationException ignored) { /* Keep the credential file outside version control on non-POSIX systems. */ }
        }
    }

    private String randomPassword(SecureRandom random) {
        byte[] bytes = new byte[24];
        random.nextBytes(bytes);
        return "Cv!" + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
    private long trailingNumber(String value) {
        int index = value.length();
        while (index > 0 && Character.isDigit(value.charAt(index - 1))) index--;
        return index == value.length() ? 0 : Long.parseLong(value.substring(index));
    }
    private String text(JsonNode row, String field) { return row.path(field).asText(); }
    private String nullableText(JsonNode row, String field) {
        JsonNode value = row.get(field);
        return value == null || value.isNull() || value.asText().isBlank() ? null : value.asText();
    }
}
