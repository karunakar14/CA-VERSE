package com.caverse.resource;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ResourceService {
    private static final Map<String, String> PREFIXES = Map.ofEntries(
            Map.entry("services", "SV-"), Map.entry("quotations", "QT-"),
            Map.entry("invoices", "INV-"), Map.entry("payments", "PMT-"),
            Map.entry("bank-accounts", "BA-"), Map.entry("compliance", "CM-"),
            Map.entry("tasks", "TK-"), Map.entry("users", "U-"),
            Map.entry("notifications", "N-"), Map.entry("documents", "D-"),
            Map.entry("settings", ""));

    private final ResourceRepository repository;
    private final ObjectMapper mapper;
    private final com.caverse.auth.AuthAccountService authAccounts;

    public ResourceService(ResourceRepository repository, ObjectMapper mapper, com.caverse.auth.AuthAccountService authAccounts) {
        this.repository = repository;
        this.mapper = mapper;
        this.authAccounts = authAccounts;
    }

    @Transactional(readOnly = true)
    public List<JsonNode> list(String resource) {
        requireSupported(resource);
        return repository.findAll(resource).stream().map(this::toJson).toList();
    }

    public List<com.caverse.auth.AuthAccountService.AssigneeOption> assignableUsers() {
        return authAccounts.assignableUsers();
    }

    @Transactional(readOnly = true)
    public JsonNode get(String resource, String id) {
        requireSupported(resource);
        return repository.find(resource, id).map(this::toJson)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Record not found"));
    }

    public JsonNode create(String resource, JsonNode input) {
        requireSupported(resource);
        if (input == null || !input.isObject()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request body must be a JSON object");
        }
        ObjectNode payload = ((ObjectNode) input).deepCopy();
        validatePayload(resource, payload);
        String id = resource.equals("settings") ? "firm" : nextId(resource);
        payload.put("id", id);
        if (resource.equals("users")) {
            authAccounts.create(payload);
            payload.remove("password");
        }
        if (resource.equals("payments")) validatePayment(payload, null);
        ResourceRecord created = repository.insert(resource, id, serialize(payload));
        if (resource.equals("payments")) refreshInvoice(payload.path("invoiceId").asText());
        return toJson(created);
    }

    public JsonNode update(String resource, String id, JsonNode input) {
        requireSupported(resource);
        if (input == null || !input.isObject()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request body must be a JSON object");
        }
        ObjectNode payload = ((ObjectNode) input).deepCopy();
        validatePayload(resource, payload);
        payload.put("id", id);
        ResourceRecord current = repository.find(resource, id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Record not found"));
        JsonNode oldPayload = toJson(current);
        if (resource.equals("users")) {
            authAccounts.update(oldPayload, payload);
            payload.remove("password");
        }
        if (resource.equals("payments")) validatePayment(payload, id);
        ResourceRecord saved = repository.update(resource, id, serialize(payload))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Record not found"));
        if (resource.equals("payments")) {
            String oldInvoice = oldPayload.path("invoiceId").asText();
            String newInvoice = payload.path("invoiceId").asText();
            refreshInvoice(oldInvoice);
            if (!oldInvoice.equals(newInvoice)) refreshInvoice(newInvoice);
        }
        return toJson(saved);
    }

    public void delete(String resource, String id) {
        requireSupported(resource);
        String invoiceId = null;
        JsonNode user = null;
        if (resource.equals("payments")) {
            invoiceId = repository.find(resource, id).map(this::toJson)
                    .map(payload -> payload.path("invoiceId").asText()).orElse(null);
        }
        if (resource.equals("users")) user = repository.find(resource, id).map(this::toJson).orElse(null);
        if (!repository.delete(resource, id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Record not found");
        }
        if (invoiceId != null && !invoiceId.isBlank()) refreshInvoice(invoiceId);
        if (user != null) authAccounts.delete(user);
    }

    private String nextId(String resource) {
        long sequence = repository.nextSequence(resource);
        String prefix = PREFIXES.get(resource);
        if (resource.equals("quotations")) return prefix + LocalDate.now().getYear() + "-" + "%03d".formatted(sequence);
        if (resource.equals("invoices")) return prefix + LocalDate.now().getYear() + "-" + "%04d".formatted(sequence);
        int width = switch (resource) {
            case "services", "bank-accounts", "users" -> 2;
            case "payments" -> 4;
            default -> 3;
        };
        return prefix + (width == 4 ? "%04d" : width == 3 ? "%03d" : "%02d").formatted(sequence);
    }

    private void requireSupported(String resource) {
        if (!PREFIXES.containsKey(resource)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown resource");
        }
    }

    private JsonNode toJson(ResourceRecord record) {
        try {
            return mapper.readTree(record.payload());
        } catch (Exception exception) {
            throw new IllegalStateException("Stored record is invalid JSON", exception);
        }
    }

    private String serialize(JsonNode payload) {
        try {
            return mapper.writeValueAsString(payload);
        } catch (Exception exception) {
            throw new IllegalArgumentException("Unable to serialize request", exception);
        }
    }

    private void validatePayment(JsonNode payment, String paymentIdBeingUpdated) {
        String invoiceId = payment.path("invoiceId").asText("");
        if (invoiceId.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "invoiceId is required");
        JsonNode invoice = repository.find("invoices", invoiceId).map(this::toJson)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invoice does not exist"));
        BigDecimal invoiceTotal = decimal(invoice.path("total"));
        BigDecimal paymentTotal = decimal(payment.path("amount"));
        for (ResourceRecord record : repository.findAll("payments")) {
            if (record.publicId().equals(paymentIdBeingUpdated)) continue;
            JsonNode existing = toJson(record);
            if (invoiceId.equals(existing.path("invoiceId").asText())) {
                paymentTotal = paymentTotal.add(decimal(existing.path("amount")));
            }
        }
        if (paymentTotal.signum() <= 0 || paymentTotal.compareTo(invoiceTotal) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment amount must be positive and cannot exceed the invoice balance");
        }
    }

    private void refreshInvoice(String invoiceId) {
        if (invoiceId == null || invoiceId.isBlank()) return;
        repository.find("invoices", invoiceId).ifPresent(record -> {
            ObjectNode invoice;
            try {
                invoice = (ObjectNode) mapper.readTree(record.payload());
            } catch (Exception exception) {
                throw new IllegalStateException("Stored invoice is invalid JSON", exception);
            }
            BigDecimal paid = BigDecimal.ZERO;
            for (ResourceRecord paymentRecord : repository.findAll("payments")) {
                JsonNode payment = toJson(paymentRecord);
                if (invoiceId.equals(payment.path("invoiceId").asText())) {
                    paid = paid.add(decimal(payment.path("amount")));
                }
            }
            BigDecimal total = decimal(invoice.path("total"));
            invoice.put("paid", paid.stripTrailingZeros());
            LocalDate dueDate;
            try {
                dueDate = LocalDate.parse(invoice.path("dueDate").asText());
            } catch (Exception exception) {
                dueDate = LocalDate.MAX;
            }
            String status = paid.compareTo(total) >= 0 ? "Paid" : paid.signum() > 0 ? "Partial" :
                    dueDate.isBefore(LocalDate.now()) ? "Overdue" : "Unpaid";
            invoice.put("status", status);
            repository.update("invoices", invoiceId, serialize(invoice));
        });
    }

    private BigDecimal decimal(JsonNode node) {
        try {
            return node.decimalValue();
        } catch (Exception exception) {
            return BigDecimal.ZERO;
        }
    }

    private void validatePayload(String resource, JsonNode payload) {
        List<String> required = switch (resource) {
            case "services" -> List.of("name", "price", "gst", "recurring", "status");
            case "quotations" -> List.of("client", "date", "validTill", "items", "total", "status");
            case "invoices" -> List.of("client", "date", "dueDate", "subtotal", "total", "status");
            case "payments" -> List.of("invoiceId", "amount", "date", "mode", "reference");
            case "bank-accounts" -> List.of("bankName", "holder", "accountNumber", "ifsc", "branch", "primary");
            case "compliance" -> List.of("client", "type", "period", "dueDate", "status");
            case "tasks" -> List.of("title", "client", "assignee", "priority", "deadline", "status");
            case "users" -> List.of("name", "email", "role", "status");
            case "notifications" -> List.of("title", "description", "type", "time");
            case "documents" -> List.of("client", "type", "fileName", "uploadedBy", "uploadedAt", "sizeKb");
            case "settings" -> List.of("values");
            default -> List.of();
        };
        for (String field : required) {
            JsonNode value = payload.get(field);
            if (value == null || value.isNull() || value.isContainerNode() && value.isEmpty() ||
                    value.isTextual() && value.asText().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " is required");
            }
        }
        if (resource.equals("services") && (decimal(payload.path("price")).signum() < 0 || decimal(payload.path("gst")).signum() < 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "price and GST cannot be negative");
        }
        if (resource.equals("invoices") && (decimal(payload.path("total")).signum() < 0 || decimal(payload.path("subtotal")).signum() < 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "invoice amounts cannot be negative");
        }
        if (resource.equals("payments") && decimal(payload.path("amount")).signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "amount must be greater than zero");
        }
    }
}
