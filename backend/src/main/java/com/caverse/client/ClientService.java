package com.caverse.client;

import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ClientService {
    private final ClientRepository repository;

    public ClientService(ClientRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> list(String query, String statusValue) {
        ClientStatus status = null;
        if (statusValue != null && !statusValue.isBlank() && !statusValue.equalsIgnoreCase("all")) {
            try {
                status = ClientStatus.valueOf(statusValue.trim().toUpperCase());
            } catch (IllegalArgumentException exception) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status must be Active or Inactive");
            }
        }
        String normalizedQuery = query == null || query.isBlank() ? null : query.trim();
        return repository.findAllFiltered(normalizedQuery, status).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ClientResponse get(String id) {
        return toResponse(find(id));
    }

    public ClientResponse create(ClientRequest request) {
        ClientEntity client = new ClientEntity();
        apply(client, request);
        client.setStatus(parseStatus(request.status(), ClientStatus.ACTIVE));
        return save(client);
    }

    public ClientResponse update(String id, ClientRequest request) {
        ClientEntity client = find(id);
        apply(client, request);
        if (request.status() != null && !request.status().isBlank()) {
            client.setStatus(parseStatus(request.status(), client.getStatus()));
        }
        return save(client);
    }

    public void delete(String id) {
        repository.delete(find(id));
    }

    private ClientEntity find(String id) {
        long numericId;
        try {
            numericId = Long.parseLong(id.replaceFirst("^CL-", ""));
        } catch (NumberFormatException exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Client not found");
        }
        return repository.findDetailedById(numericId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Client not found"));
    }

    private ClientResponse save(ClientEntity client) {
        try {
            return toResponse(repository.saveAndFlush(client));
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A client with this PAN already exists");
        }
    }

    private void apply(ClientEntity client, ClientRequest request) {
        client.setClientType(request.clientType().trim());
        client.setFrequency(blankToNull(request.frequency()));
        client.setName(request.name().trim());
        client.setFirmName(blankToNull(request.firmName()));
        client.setGstin(blankToNull(request.gstin()));
        client.setPan(request.pan().trim().toUpperCase());
        client.setEmail(request.email().trim());
        client.setMobile(request.mobile().trim());
        client.setCity(request.city().trim());
        client.setState(request.state().trim());
        client.setAssignedTo(request.assignedTo().trim());
        client.setDocuments(request.documents() == null ? new LinkedHashSet<>() : request.documents().stream()
                .map(document -> new ClientDocument(document.id(), document.name(), document.type(),
                        document.uploadedAt() == null ? LocalDate.now() : document.uploadedAt(),
                        document.sizeKb() == null ? 0 : document.sizeKb()))
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new)));
        client.setServices(request.services() == null ? new LinkedHashSet<>() : request.services().stream()
                .map(service -> new ClientServiceAssignment(service.id(), service.service(), service.notes()))
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new)));
    }

    private ClientResponse toResponse(ClientEntity client) {
        return new ClientResponse("CL-%04d".formatted(client.getId()), client.getClientType(), client.getFrequency(),
                client.getName(), client.getFirmName(), client.getGstin(), client.getPan(), client.getEmail(),
                client.getMobile(), client.getCity(), client.getState(), client.getAssignedTo(),
                client.getStatus().name().equals("ACTIVE") ? "Active" : "Inactive", client.getCreatedAt(),
                client.getDocuments().stream().map(document -> new ClientRequest.DocumentRequest(document.getId(),
                        document.getName(), document.getType(), document.getUploadedAt(), document.getSizeKb())).toList(),
                client.getServices().stream().map(service -> new ClientRequest.ServiceRequest(service.getId(),
                        service.getService(), service.getNotes())).toList());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private ClientStatus parseStatus(String value, ClientStatus fallback) {
        if (value == null || value.isBlank()) return fallback;
        return switch (value.trim().toLowerCase()) {
            case "active" -> ClientStatus.ACTIVE;
            case "inactive" -> ClientStatus.INACTIVE;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status must be Active or Inactive");
        };
    }
}
