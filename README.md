# Online Shopping Application — Spring Boot Microservices (CartNest)

A hands-on microservices mini project built with **Java 21**, **Spring Boot 3.3.5**, **Spring Cloud (Eureka, Gateway, OpenFeign)**, **MySQL 8.4**, and a clean **HTML/CSS/JS** storefront served right through the API Gateway.

## Modules & Ports

| Service | Package | Port | Database | Purpose |
|---|---|---|---|---|
| `discovery-server` | `com.ecommerce.discoveryserver` | `8761` | — | Eureka Service Discovery |
| `api-gateway` | `com.ecommerce.apigateway` | `8080` | — | Single entry point, routing, CORS & storefront UI |
| `product-service` | `com.ecommerce.productservice` | `8081` | `productdb` | Product catalog CRUD, search, stock deduction |
| `user-service` | `com.ecommerce.userservice` | `8082` | `userdb` | User registration, BCrypt login, profile CRUD |
| `order-service` | `com.ecommerce.orderservice` | `8083` | `orderdb` | Place orders using OpenFeign calls to User, Product & Payment |
| `payment-service` | `com.ecommerce.paymentservice` | `8084` | `paymentdb` | Simulated payments (`UPI`, `CARD`, `NET_BANKING`, `COD`) |

Each business service owns its own database. No JPA entities or repositories are shared across services.

## Folder Layout

```text
online-shopping-microservices/
├── discovery-server/      # Eureka registry (:8761)
├── api-gateway/           # Spring Cloud Gateway + storefront UI (:8080)
├── product-service/       # Product CRUD & stock (:8081)
├── user-service/          # Registration & login (:8082)
├── order-service/         # Orders + OpenFeign clients (:8083)
├── payment-service/       # Simulated payments (:8084)
├── sql/                   # 01_create_databases.sql, 02_schema.sql, 03_sample_data.sql
├── postman/               # Ready-to-import Postman collection
├── docs/                  # Architecture diagram & project documentation
├── docker-compose.yml     # Optional one-command Docker setup
├── .env.example           # Copy to .env and set your MySQL password
└── start-all.ps1          # Helper script to start all 6 services locally
```

## Quick Start (Local)

1. Copy `.env.example` to `.env` and fill in `DB_PASSWORD`.
2. Run the SQL scripts in MySQL Workbench (or `mysql` CLI):
   - `sql/01_create_databases.sql`
   - `sql/02_schema.sql`
   - `sql/03_sample_data.sql`
3. Start the services in order (`discovery-server` first, then the rest), or run:
   ```powershell
   .\start-all.ps1
   ```
4. Open:
   - **Storefront UI:** http://localhost:8080 (or `http://localhost:8085` if port `8080` is already in use — `start-all.ps1` detects this automatically!)
   - **Eureka Dashboard:** http://localhost:8761

## Quick Start (Docker Compose)

```powershell
docker compose up --build
```

## Sample Login

- Email: `aarav.sharma@example.com`
- Password: `pass1234`

(Or click **"Fill sample customer account"** in the Sign In dialog, or register a brand new user.)

## Postman Testing

Import `postman/Online-Shopping-Microservices.postman_collection.json` into Postman. It includes:
- All 5 direct `product-service` endpoints (`:8081`) matching the lab guide.
- Full User, Order, and Payment requests routed through `api-gateway` (`:8080`).

## Notes on Security

- Real MySQL credentials live only in `.env` (gitignored).
- Passwords saved via `user-service` are hashed with `BCryptPasswordEncoder` and marked `WRITE_ONLY` so they never appear in JSON responses.
- Payments are simulated for learning — no real card numbers or bank details are collected or stored.
