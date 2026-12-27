# CartNest — Online Shopping Microservices Application

This is my mini project for the **Java Advanced (Spring Boot Microservices)** course. The goal was to build a working online shopping application split into independent Spring Boot microservices instead of one big monolithic app, with each business service owning its own MySQL database.

I built **6 Spring Boot services** using **Java 21**, **Spring Boot 3.3.5**, **Spring Cloud 2023.0.3**, and **MySQL 8.4**, and added a simple, responsive storefront (**CartNest**) hosted through the API Gateway so the full customer flow — browsing, signing in, placing orders, simulated payments, and managing products — can be demoed right in the browser.

---

## Architecture Diagram

![CartNest Microservices Architecture Diagram](docs/architecture-diagram.svg)

---

## Modules & Ports

| Module | Folder | Package | Port | Database | What It Handles |
|---|---|---|---|---|---|
| **1. User Service** | `user-service/` | `com.ecommerce.userservice` | `8082` | `userdb` | User registration, login (BCrypt), profile CRUD |
| **2. Product Service** | `product-service/` | `com.ecommerce.productservice` | `8081` | `productdb` | Product catalog CRUD, search/category filter, stock deduction |
| **3. Order Service** | `order-service/` | `com.ecommerce.orderservice` | `8083` | `orderdb` | Place orders via **OpenFeign** & manage order status |
| **4. Payment Service** | `payment-service/` | `com.ecommerce.paymentservice` | `8084` | `paymentdb` | Simulated payments (`UPI`, `CARD`, `NET_BANKING`, `COD`) |
| **5. Eureka Server** | `discovery-server/` | `com.ecommerce.discoveryserver` | `8761` | — | Service registration & discovery dashboard |
| **6. API Gateway** | `api-gateway/` | `com.ecommerce.apigateway` | `8080` *(or `8085`)* | — | Single entry point, routing, CORS & storefront UI |

Each business service uses its own separate MySQL schema (`productdb`, `userdb`, `orderdb`, `paymentdb`) and does not share JPA entities or repositories with other services.

---

## Repository Structure

```text
Online-Shopping-Microservices/
├── discovery-server/      # Module 5: Eureka Service Discovery (:8761)
├── api-gateway/           # Module 6: Spring Cloud Gateway + CartNest UI (:8080 / :8085)
├── product-service/       # Module 2: Product CRUD & stock (:8081)
├── user-service/          # Module 1: User registration & auth (:8082)
├── order-service/         # Module 3: Order management + OpenFeign clients (:8083)
├── payment-service/       # Module 4: Simulated payment processing (:8084)
├── sql/                   # 01_create_databases.sql, 02_schema.sql, 03_sample_data.sql
├── postman/               # Online-Shopping-Microservices.postman_collection.json
├── docs/                  # Architecture SVG, API test report, screenshots & notes
├── submissions/           # All 7 separate PDF submission documents
├── docker-compose.yml     # Optional Docker Compose setup for all services + MySQL
├── .env.example           # Copy to .env and add your local MySQL password
├── start-all.ps1          # Helper script to launch all 6 services on Windows
└── stop-all.ps1           # Helper script to stop running services cleanly
```

---

## Application Execution Screenshots

| Shop Home (`:8085`) | Product Quick-View |
|---|---|
| ![Shop Home](docs/screenshots/01-shop-home.png) | ![Product Quick-View](docs/screenshots/02-product-quick-view.png) |

| Sign In Modal | Shopping Bag & Checkout Drawer |
|---|---|
| ![Sign In Modal](docs/screenshots/06-signin-modal.png) | ![Cart Checkout Drawer](docs/screenshots/07-cart-checkout-drawer.png) |

| Orders & Payments Tracking | Store Management Dashboard |
|---|---|
| ![Orders and Payments](docs/screenshots/03-orders-and-payments.png) | ![Manage Dashboard](docs/screenshots/04-manage-dashboard.png) |

**Eureka Service Registry (`:8761`) — all 5 client services `UP (1)`:**

![Eureka Service Discovery Registry](docs/screenshots/05-eureka-registry.png)

---

## Postman Desktop API Testing Screenshots

| Add Product (`201 Created`) | Get All Products (`200 OK`) |
|---|---|
| ![Postman Add Product](docs/postman-screenshots/01_add_product.png) | ![Postman Get All Products](docs/postman-screenshots/02_get_all_products.png) |

| Update Product (`200 OK`) | Delete Product (`204 No Content`) |
|---|---|
| ![Postman Update Product](docs/postman-screenshots/03_update_product.png) | ![Postman Delete Product](docs/postman-screenshots/04_delete_product.png) |

| User Login via Gateway (`200 OK`) | Place Order via OpenFeign (`201 Created`) |
|---|---|
| ![Postman Login User](docs/postman-screenshots/05_user_login.png) | ![Postman Place Order](docs/postman-screenshots/06_place_order.png) |

**Get All Payments via Gateway (`200 OK`):**

![Postman Get All Payments](docs/postman-screenshots/07_get_all_payments.jpg)

---

## Submission Deliverables (7 Separate PDFs)

All required submission PDFs are included inside [`submissions/`](submissions/):

1. [`01_Complete_Java_Source_Code.pdf`](submissions/01_Complete_Java_Source_Code.pdf) — Source code, configs, Feign clients, and Dockerfiles for all 6 modules
2. [`02_MySQL_Database_Schema_and_SQL_Scripts.pdf`](submissions/02_MySQL_Database_Schema_and_SQL_Scripts.pdf) — Schema design, SQL scripts, and live MySQL 8.4 table/row outputs
3. [`03_Postman_API_Testing_Screenshots.pdf`](submissions/03_Postman_API_Testing_Screenshots.pdf) — Real Postman Desktop screenshots + 17/17 endpoint summary table
4. [`04_Microservices_Architecture_Diagram.pdf`](submissions/04_Microservices_Architecture_Diagram.pdf) — Architecture diagram, OpenFeign sequence diagram, and routing table
5. [`05_Application_Execution_Screenshots.pdf`](submissions/05_Application_Execution_Screenshots.pdf) — Full storefront, modal, dashboard, and Eureka screenshots
6. [`06_Project_Documentation.pdf`](submissions/06_Project_Documentation.pdf) — Detailed project report, tech stack, security notes, challenges, and future scope
7. [`07_Working_Project_Demonstration.pdf`](submissions/07_Working_Project_Demonstration.pdf) — Setup steps, 5-minute demo flow, runtime verification, and viva Q&A

---

## How to Run Locally

### 1. Database Setup
1. Copy `.env.example` to `.env` and set your local MySQL root password in `DB_PASSWORD`.
2. Run these three SQL scripts in order inside MySQL Workbench or the `mysql` CLI:
   - [`sql/01_create_databases.sql`](sql/01_create_databases.sql)
   - [`sql/02_schema.sql`](sql/02_schema.sql)
   - [`sql/03_sample_data.sql`](sql/03_sample_data.sql)

### 2. Start All 6 Services
Either run the helper script from the project root:

```powershell
.\start-all.ps1
```

*(It automatically switches API Gateway from `8080` to `8085` if port `8080` is already busy on your machine.)*

Or start them manually in separate VS Code terminals in this order:
1. `discovery-server` → `mvn spring-boot:run`
2. `product-service`, `user-service`, `payment-service` → `mvn spring-boot:run`
3. `order-service` → `mvn spring-boot:run`
4. `api-gateway` → `mvn spring-boot:run` *(add `-Dspring-boot.run.arguments=--server.port=8085` if `8080` is busy)*

To stop all running services:
```powershell
.\stop-all.ps1
```

### 3. Open in Browser
- **Storefront UI:** `http://localhost:8080` *(or `http://localhost:8085` if `8080` is busy)*
- **Eureka Dashboard:** `http://localhost:8761`

### 4. Optional: Run With Docker Compose
```powershell
docker compose up --build
```

---

## Sample Test Account

- **Email:** `aarav.sharma@example.com`
- **Password:** `pass1234`

You can also click **Fill sample customer account** in the Sign In modal or register a new customer account directly.

---

## Postman & API Testing

Import [`postman/Online-Shopping-Microservices.postman_collection.json`](postman/Online-Shopping-Microservices.postman_collection.json) into Postman. It covers:
- All 5 direct `product-service` CRUD endpoints (`http://localhost:8081`)
- User, Order, and Payment endpoints routed through `api-gateway` (`gatewayUrl` defaults to `http://localhost:8085`; change it to `http://localhost:8080` if `8080` is free on your PC)

The latest live execution results (**17 / 17 passed**) are also saved in [`docs/api-test-report.html`](docs/api-test-report.html) and [`docs/api-test-results.json`](docs/api-test-results.json).

---

## Main REST Endpoints

- **Product Service (`:8081`):** `POST /api/products`, `GET /api/products` (`?category=`, `?search=`), `GET /api/products/{id}`, `PUT /api/products/{id}`, `PUT /api/products/{id}/reduce-stock?quantity=N`, `DELETE /api/products/{id}`
- **User Service (`:8082`):** `POST /api/users`, `POST /api/users/login`, `GET /api/users`, `GET /api/users/{id}`, `PUT /api/users/{id}`, `DELETE /api/users/{id}`
- **Order Service (`:8083`):** `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`, `GET /api/orders/user/{userId}`, `PUT /api/orders/{id}/status`
- **Payment Service (`:8084`):** `POST /api/payments`, `GET /api/payments`, `GET /api/payments/{id}`, `GET /api/payments/order/{orderId}`, `GET /api/payments/user/{userId}`

---

## Notes & What I Ran Into While Building

- Kept entity classes plain (explicit getters/setters instead of Lombok) so the code stays easy to read and explain during viva.
- Stored MySQL credentials in a gitignored `.env` file loaded via `spring.config.import`, so no passwords are committed.
- Hashed passwords with `BCryptPasswordEncoder` and marked `User.password` as `WRITE_ONLY` so hashes are never returned in JSON responses.
- Payments are simulated for learning — no real card numbers or bank details are accepted or stored.
- Port `8080` was occupied by `httpd` on my laptop, so I added a clean fallback to `8085` in `start-all.ps1` and made the Manage dashboard show the actual gateway port dynamically.
- Fixed a CSS bug where `.modal-form { display: flex; }` overrode the HTML `[hidden]` attribute inside the Sign In modal by adding `[hidden] { display: none !important; }`.
