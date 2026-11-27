CREATE TABLE auth_otp_challenges (
    challenge_id CHAR(36) NOT NULL,
    email VARCHAR(254) NOT NULL,
    purpose VARCHAR(24) NOT NULL,
    otp_hash CHAR(64) NOT NULL,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    expires_at TIMESTAMP NOT NULL,
    consumed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (challenge_id),
    INDEX idx_auth_otp_email_purpose_created (email, purpose, created_at),
    INDEX idx_auth_otp_expiry (expires_at)
);
