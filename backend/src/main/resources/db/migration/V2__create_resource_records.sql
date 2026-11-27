CREATE TABLE resource_records (
    id BIGINT NOT NULL AUTO_INCREMENT,
    resource VARCHAR(32) NOT NULL,
    public_id VARCHAR(64) NOT NULL,
    payload JSON NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_resource_records_public_id UNIQUE (resource, public_id),
    INDEX idx_resource_records_resource_created (resource, created_at)
);
