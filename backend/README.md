# CA-VERSE API

Spring Boot REST API backed by MySQL. Client details use relational tables; the other app modules use versioned JSON records in a shared resource table.

## Requirements

- Java 17 or newer
- Maven 3.6.3 or newer
- MySQL 8.x

## Run locally

Create a database once:

```sql
CREATE DATABASE caverse CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

The checked-in local defaults connect as MySQL `root` with an empty password. Override `DB_USERNAME`, `DB_PASSWORD`, and `DB_URL` in your shell for your own database user. Spring Boot does not load `.env` files automatically.

Start the API:

```sh
mvn spring-boot:run
```

Flyway applies schema changes at startup. The API listens on `http://localhost:8080`.

## API

- `GET /api/health`
- `GET /api/clients?q=mehta&status=Active`
- `GET /api/clients/{id}`
- `POST /api/clients`
- `PUT /api/clients/{id}`
- `DELETE /api/clients/{id}`
- `GET|POST /api/{resource}` and `GET|PUT|DELETE /api/{resource}/{id}` for `services`, `quotations`, `invoices`, `payments`, `bank-accounts`, `compliance`, `tasks`, `users`, `notifications`, `documents`, and `settings`

Client IDs use the frontend-friendly form `CL-0001`. PAN is unique. Create and update requests accept the same client fields used by the UI, plus optional `documents` and `services` arrays. Status values in the API are `Active` and `Inactive`.

On first startup, Flyway creates the schema and the API imports the application's mock records into an empty matching table. The import preserves mock IDs, skips records that already exist, and records its completion in `app_seed_history`. Set `APP_SEED_MOCK_DATA=false` to disable the import. Client rows use relational tables; other module records use `resource_records`.

The API uses HTTP Basic authentication with BCrypt password hashes. The React app keeps credentials for the current browser tab and sends them on API requests, so deploy it behind HTTPS. Role checks are enforced by the API as well as reflected in the sidebar and mutation controls. The initial demo users are the five accounts in the mock user list. On first seed, random passwords are written to the ignored, owner-readable `backend/seed-credentials.txt` file; replace them immediately. Alternatively set `APP_SEED_DEMO_PASSWORD` to a strong temporary password before the first seed. Inactive users cannot sign in. Invited users must receive a temporary password of at least 12 characters.

Role access:

- Super Admin: all modules and actions.
- CA Partner: all module actions except user administration.
- Accountant: client, quotation, invoice, payment, bank, compliance, task, and document changes; read access to other business lists and reports.
- Auditor: read-only access to business data and reports.
- Staff: read access to clients and services; changes to compliance filings, tasks, and documents.
- Client Portal: read-only access to its assigned client's profile, invoices, payments, and documents. The assignment is selected when a Super Admin invites the portal user.

The React client calls this API at `http://localhost:8080/api` by default. Set `VITE_API_BASE_URL` at frontend build time to use another host. Resource IDs are allocated by the server. Recording, editing, or deleting a payment recalculates the linked invoice's paid amount and status inside the same database transaction.
