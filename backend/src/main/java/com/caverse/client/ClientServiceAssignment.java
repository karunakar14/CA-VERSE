package com.caverse.client;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ClientServiceAssignment {
    @Column(name = "assignment_id", nullable = false, length = 80)
    private String id;
    @Column(nullable = false, length = 180)
    private String service;
    @Column(length = 500)
    private String notes;

    protected ClientServiceAssignment() {}
    public ClientServiceAssignment(String id, String service, String notes) {
        this.id = id; this.service = service; this.notes = notes;
    }
    public String getId() { return id; }
    public String getService() { return service; }
    public String getNotes() { return notes; }
}
