CREATE TABLE auth_users (
    email VARCHAR(254) NOT NULL,
    name VARCHAR(160) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    app_role VARCHAR(32) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'Active',
    client_id VARCHAR(32),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (email),
    INDEX idx_auth_users_status (status),
    INDEX idx_auth_users_role (app_role)
);
