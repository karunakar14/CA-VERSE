package com.caverse.client;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record ClientRequest(
        @NotBlank @Size(max = 32) String clientType,
        @Size(max = 16) String frequency,
        @NotBlank @Size(max = 160) String name,
        @Size(max = 180) String firmName,
        @Pattern(regexp = "^$|^[0-9A-Za-z]{15}$", message = "GSTIN must contain 15 letters or digits") String gstin,
        @NotBlank @Pattern(regexp = "^[A-Za-z]{5}[0-9]{4}[A-Za-z]$", message = "PAN format is invalid") String pan,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 20) String mobile,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 100) String state,
        @NotBlank @Size(max = 160) String assignedTo,
        String status,
        @Valid List<DocumentRequest> documents,
        @Valid List<ServiceRequest> services
) {
    public record DocumentRequest(
            @NotBlank @Size(max = 80) String id,
            @NotBlank @Size(max = 255) String name,
            @NotBlank @Size(max = 100) String type,
            LocalDate uploadedAt,
            @PositiveOrZero Integer sizeKb
    ) {}

    public record ServiceRequest(
            @NotBlank @Size(max = 80) String id,
            @NotBlank @Size(max = 180) String service,
            @Size(max = 500) String notes
    ) {}
}
