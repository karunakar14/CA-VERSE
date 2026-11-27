CREATE TABLE clients (
    id BIGINT NOT NULL AUTO_INCREMENT,
    client_type VARCHAR(32) NOT NULL,
    frequency VARCHAR(16),
    name VARCHAR(160) NOT NULL,
    firm_name VARCHAR(180),
    gstin VARCHAR(15),
    pan VARCHAR(10) NOT NULL,
    email VARCHAR(254) NOT NULL,
    mobile VARCHAR(20) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    assigned_to VARCHAR(160) NOT NULL,
    status VARCHAR(16) NOT NULL,
    created_at DATE NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_clients_pan UNIQUE (pan),
    INDEX idx_clients_name (name),
    INDEX idx_clients_status (status)
);

CREATE TABLE client_documents (
    client_id BIGINT NOT NULL,
    document_id VARCHAR(80) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    uploaded_at DATE NOT NULL,
    size_kb INT NOT NULL,
    CONSTRAINT fk_client_documents_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE CASCADE
);

CREATE TABLE client_services (
    client_id BIGINT NOT NULL,
    assignment_id VARCHAR(80) NOT NULL,
    service VARCHAR(180) NOT NULL,
    notes VARCHAR(500),
    CONSTRAINT fk_client_services_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE CASCADE
);
