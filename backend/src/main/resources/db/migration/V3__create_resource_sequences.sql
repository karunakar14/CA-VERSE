CREATE TABLE resource_sequences (
    resource VARCHAR(32) NOT NULL,
    next_value BIGINT NOT NULL,
    PRIMARY KEY (resource)
);
