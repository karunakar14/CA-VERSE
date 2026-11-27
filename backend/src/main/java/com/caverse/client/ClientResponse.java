package com.caverse.client;

import java.time.LocalDate;
import java.util.List;

public record ClientResponse(
        String id,
        String clientType,
        String frequency,
        String name,
        String firmName,
        String gstin,
        String pan,
        String email,
        String mobile,
        String city,
        String state,
        String assignedTo,
        String status,
        LocalDate createdAt,
        List<ClientRequest.DocumentRequest> documents,
        List<ClientRequest.ServiceRequest> services
) {}
