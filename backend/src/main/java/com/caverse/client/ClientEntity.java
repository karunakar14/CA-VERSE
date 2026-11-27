package com.caverse.client;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "clients", uniqueConstraints = {
        @UniqueConstraint(name = "uk_clients_pan", columnNames = "pan")
})
public class ClientEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "client_type", nullable = false, length = 32)
    private String clientType;

    @Column(length = 16)
    private String frequency;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(name = "firm_name", length = 180)
    private String firmName;

    @Column(length = 15)
    private String gstin;

    @Column(nullable = false, length = 10)
    private String pan;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(nullable = false, length = 20)
    private String mobile;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(name = "assigned_to", nullable = false, length = 160)
    private String assignedTo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private ClientStatus status = ClientStatus.ACTIVE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDate createdAt = LocalDate.now();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "client_documents", joinColumns = @JoinColumn(name = "client_id"))
    private Set<ClientDocument> documents = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "client_services", joinColumns = @JoinColumn(name = "client_id"))
    private Set<ClientServiceAssignment> services = new LinkedHashSet<>();

    protected ClientEntity() {}

    public Long getId() { return id; }
    public String getClientType() { return clientType; }
    public void setClientType(String clientType) { this.clientType = clientType; }
    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getFirmName() { return firmName; }
    public void setFirmName(String firmName) { this.firmName = firmName; }
    public String getGstin() { return gstin; }
    public void setGstin(String gstin) { this.gstin = gstin; }
    public String getPan() { return pan; }
    public void setPan(String pan) { this.pan = pan; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }
    public ClientStatus getStatus() { return status; }
    public void setStatus(ClientStatus status) { this.status = status; }
    public LocalDate getCreatedAt() { return createdAt; }
    public Set<ClientDocument> getDocuments() { return documents; }
    public void setDocuments(Set<ClientDocument> documents) { this.documents = documents; }
    public Set<ClientServiceAssignment> getServices() { return services; }
    public void setServices(Set<ClientServiceAssignment> services) { this.services = services; }
}
