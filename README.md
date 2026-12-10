# LedgerCore

A production-style **double-entry financial transaction processing engine** with an interactive **React Operations Console**, built with **Spring Boot**, **PostgreSQL**, **Resilience4j**, and **React + Vite**.

LedgerCore is engineered around concrete distributed-systems failure modes—race conditions, partial payment failures, dual-write inconsistencies, and silent balance drift—so that every money movement remains strictly consistent, idempotent, fault-tolerant, and auditable.

---

## Core Financial Invariant

Every transfer writes balanced **DEBIT** and **CREDIT** entries into an append-only `ledger_entry` journal within a single ACID transaction:

$$\sum \text{Debits} - \sum \text{Credits} = 0$$

Account balances are further enforced at the database layer via Flyway-managed constraints (`CHECK (balance >= 0)`).

---

## System Architecture

```mermaid
flowchart LR
    UI["React Fin
    Tech Console (Vite + Tailwind)"] -->|JWT Bearer| API["Spring Boot REST API"]
    API --> AUTH["Spring Security + JWT Filter"]
    API --> TX["TransferService (@Version + @Retryable)"]
    TX --> DB[("PostgreSQL (Accounts, Transfers, Ledger, Outbox)")]
    TX -->|CircuitBreaker| GW["PaymentGatewayClient (Chaos Switch)"]
    OUTBOX["OutboxRelayService (SKIP LOCKED Poller)"] --> DB
    REC["ReconciliationService (Nightly + On-Demand Audit)"] --> DB
```

---

## Implemented Engineering Features

### 1. Concurrency Control & Idempotency
- **Optimistic Locking (`@Version`) + Bounded Retry (`@Retryable`)**: Prevents lost updates under concurrent transfers using exponential backoff instead of coarse pessimistic table locks.
- **Idempotency Keys**: Unique `idempotency_key` enforcement on transfers ensures network retries never double-charge an account.
- **Verified Stress Suite**: Tested under multi-threaded concurrency in `TransferConcurrencyTest`.

### 2. Resilient 3-State Payment Lifecycle & Chaos Switch
- **3-State Lifecycle**: `PENDING` $\rightarrow$ `COMPLETED` / `FAILED` avoids holding database locks across external payment gateway I/O.
- **Resilience4j Circuit Breaker**: Protects `PaymentGatewayClient` (`MockPaymentGatewayClient`) with configurable sliding-window failure thresholds and fallback handling.
- **Live Chaos Simulation API**: Inject simulated 503 outages, 3-second latency delays, and inspect or reset the circuit breaker via `/api/v1/gateway/*`.

### 3. Transactional Outbox Pattern (Dual-Write Elimination)
- Transfer mutations and `outbox_events` records commit atomically inside the same PostgreSQL transaction.
- `OutboxRelayService` polls pending events with `SELECT ... FOR UPDATE SKIP LOCKED` so concurrent workers never process duplicate events.

### 4. Automated Reconciliation & Audit Engine
- `ReconciliationService` verifies `initial_balance + SUM(credits) - SUM(debits)` against each account's recorded `balance` and persists `ReconciliationRecord` (`MATCHED` or `DISCREPANCY_DETECTED`).
- Runs automatically on a nightly 2:00 AM cron schedule and on-demand via `POST /api/v1/reconciliation/run`.

### 5. Interactive React FinTech Ops Console (`frontend/`)
- **1-Click JWT Demo Session & Account Seeding** (`Navbar`, `AccountsPanel`).
- **Double-Entry Transfer & Concurrency Stress Launcher** (`TransferPanel`) with live `DEBIT`/`CREDIT` journal inspection.
- **Live Chaos Engineering Controls & Circuit Breaker Indicator** (`ChaosPanel`).
- **One-Click System Audit Table & Real-Time Event Log** (`AuditPanel`, `App`).

### 6. API Docs & Observability
- **OpenAPI 3 / Swagger UI**: Interactive documentation at `/swagger-ui.html` with JWT Bearer authentication.
- **Spring Boot Actuator**: Live health and metrics endpoints at `/actuator/health`, `/actuator/metrics`, and `/actuator/prometheus`.

---

## Architecture Decision Records (ADRs)

- [ADR-001: Concurrency and Locking Strategy](docs/adr/001-concurrency-and-locking-strategy.md)
- [ADR-002: Resilience and Payment Lifecycle](docs/adr/002-resilience-and-payment-lifecycle.md)

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot, Spring Data JPA, Spring Security (JWT), Spring Retry |
| **Resilience** | Resilience4j Circuit Breaker |
| **Database** | PostgreSQL, Flyway Migrations |
| **Frontend** | React 19, Vite, Tailwind CSS, Lucide Icons (`frontend/`) |
| **API Docs & Observability** | Springdoc OpenAPI (Swagger UI), Spring Boot Actuator |
| **Testing** | JUnit 5, Spring Boot Test (`TransferConcurrencyTest`, `PaymentResilienceTest`, `OutboxPatternTest`, `ReconciliationTest`) |

---

## Key API Endpoints

| Area | Endpoint | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /auth/register`, `POST /auth/login` | Register & obtain JWT token |
| **Accounts** | `POST /accounts`, `GET /accounts`, `PATCH /accounts/deposit/{accountNumber}` | Create accounts, list balances, deposit/withdraw |
| **Transfers** | `POST /api/v1/transfers`, `GET /api/v1/transfers` | Execute idempotent double-entry transfers |
| **Ledger** | `GET /api/v1/accounts/{accountNumber}/ledger` | Inspect append-only double-entry journal |
| **Reconciliation** | `POST /api/v1/reconciliation/run` | Trigger system-wide ledger audit |
| **Chaos Switch** | `GET /api/v1/gateway/status`, `POST /api/v1/gateway/simulate-outage` | Simulate gateway outages/timeouts & inspect Circuit Breaker |

---

## Running Locally

### 1. Backend (Spring Boot + PostgreSQL)
Ensure PostgreSQL is running with a `ledgercore` database configured in `src/main/resources/application.properties`, then start the backend:

```bash
mvn spring-boot:run
```

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Actuator Health:** `http://localhost:8080/actuator/health`

### 2. Frontend Console (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

- **Ops Console:** `http://localhost:5173`

### 3. Run Automated Test Suite
```bash
mvn test
```

---

## Roadmap

- [x] Core Double-Entry Ledger, Optimistic Locking & Idempotency
- [x] 3-State Payment Lifecycle & Resilience4j Circuit Breaker
- [x] Transactional Outbox Pattern (`SKIP LOCKED`)
- [x] Automated Reconciliation & Audit Engine
- [x] OpenAPI / Swagger UI, Actuator & Chaos Endpoints
- [x] React FinTech Ops Console (`frontend/`)
- [ ] Load Testing & Throughput/Latency Benchmarks (k6)
