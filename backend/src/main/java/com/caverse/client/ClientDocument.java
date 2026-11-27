package com.caverse.client;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.time.LocalDate;

@Embeddable
public class ClientDocument {
    @Column(name = "document_id", nullable = false, length = 80)
    private String id;
    @Column(nullable = false, length = 255)
    private String name;
    @Column(nullable = false, length = 100)
    private String type;
    @Column(name = "uploaded_at", nullable = false)
    private LocalDate uploadedAt;
    @Column(name = "size_kb", nullable = false)
    private Integer sizeKb;

    protected ClientDocument() {}
    public ClientDocument(String id, String name, String type, LocalDate uploadedAt, Integer sizeKb) {
        this.id = id; this.name = name; this.type = type; this.uploadedAt = uploadedAt; this.sizeKb = sizeKb;
    }
    public String getId() { return id; }
    public String getName() { return name; }
    public String getType() { return type; }
    public LocalDate getUploadedAt() { return uploadedAt; }
    public Integer getSizeKb() { return sizeKb; }
}
