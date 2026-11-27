CREATE TABLE app_seed_history (
    seed_key VARCHAR(80) NOT NULL,
    seeded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (seed_key)
);
