# Assignment Checklist & Guide Presentation Notes

## 1. Assignment Submission Checklist

| # | Submission Requirement | Status | Where to Find It |
|---|---|---|---|
| 1 | Complete Java Source Code (6 microservices) | Done | `discovery-server/`, `api-gateway/`, `product-service/`, `user-service/`, `order-service/`, `payment-service/` |
| 2 | MySQL Database Schema & SQL Scripts | Done | `sql/01_create_databases.sql`, `sql/02_schema.sql`, `sql/03_sample_data.sql` |
| 3 | Postman API Testing Collection & Results | Ready | `postman/Online-Shopping-Microservices.postman_collection.json` + `docs/api-test-results.json` *(import into Postman Desktop to take Postman UI screenshots)* |
| 4 | Microservices Architecture Diagram | Done | `docs/architecture-diagram.svg` (plus Mermaid diagram inside `docs/PROJECT_DOCUMENTATION.md`) |
| 5 | Application Execution Screenshots | Done | `docs/screenshots/01-shop-home.png` through `05-eureka-registry.png` |
| 6 | Project Documentation | Done | `README.md`, `docs/PROJECT_DOCUMENTATION.md`, and this file |
| 7 | Working Project Demonstration | Live | Storefront: `http://localhost:8085` · Eureka: `http://localhost:8761` |

### Note on Postman Screenshots
- Import `postman/Online-Shopping-Microservices.postman_collection.json` into **Postman Desktop** (`gatewayUrl` is already set to `http://localhost:8085`).
- Hit **Send** on:
  1. `POST http://localhost:8081/api/products` (Add Product — `201 Created`)
  2. `GET http://localhost:8081/api/products` (List Products — `200 OK`)
  3. `PUT http://localhost:8081/api/products/{id}` (Update Product — `200 OK`)
  4. `DELETE http://localhost:8081/api/products/{id}` (Delete Product — `204 No Content`)
  5. `POST http://localhost:8085/api/users/login` (Login — `200 OK`)
  6. `POST http://localhost:8085/api/orders` (Order via OpenFeign — `201 Created`)
  7. `GET http://localhost:8085/api/payments/order/1` (Payment record — `200 OK`)
- Take screenshots of those responses to attach alongside `docs/screenshots/`.

---

## 2. What to Explain to Your Guide (Simple Viva Script)

### A. What is the task?
"Our assignment was to build an **Online Shopping Application** using **Spring Boot Microservices Architecture** with Java 21, Spring Cloud, MySQL, Postman, and Docker. Instead of putting everything into one big monolithic project, each feature runs as its own independent Spring Boot service with its own MySQL database."

### B. What did we build? (6 services)
1. **Eureka Server (`discovery-server`, port `8761`)** — acts like a phonebook. All other services register themselves here so they can find each other by name instead of hardcoded IP addresses.
2. **API Gateway (`api-gateway`, port `8080` default / `8085` locally)** — single entry point for the browser and Postman. It forwards `/api/products/**`, `/api/users/**`, `/api/orders/**`, and `/api/payments/**` to the right service using Eureka, handles CORS, and also hosts the **CartNest** shopping UI.
3. **Product Service (`product-service`, port `8081`, DB `productdb`)** — full CRUD for products, search & category filters, validation, and a `reduce-stock` endpoint called when an order is placed.
4. **User Service (`user-service`, port `8082`, DB `userdb`)** — user registration, login, and profile management. Passwords are hashed using **BCrypt** and marked `WRITE_ONLY` so they are never returned in JSON responses.
5. **Order Service (`order-service`, port `8083`, DB `orderdb`)** — places orders and tracks status (`PENDING`, `CONFIRMED`, `PLACED`, `SHIPPED`, `DELIVERED`, `CANCELLED`). It uses **OpenFeign** to talk to User, Product, and Payment services.
6. **Payment Service (`payment-service`, port `8084`, DB `paymentdb`)** — simulates payment processing (`UPI`, `CARD`, `NET_BANKING`, `COD`), generates a unique transaction reference (`TXN-XXXXXXXX`), and never stores real card details.

### C. Explain the End-to-End Order Flow (Guides Love This!)
"When a customer clicks **Place order**, the request hits the **API Gateway**, which looks up `order-service` in **Eureka**. Inside `OrderService.placeOrder()`, it uses **OpenFeign** to:
1. Check that the user exists in `user-service`.
2. Check product price and stock in `product-service`.
3. Save the order in `orderdb` to get an order ID.
4. Reduce stock in `product-service`.
5. Call `payment-service` to create a simulated transaction ID in `paymentdb`.
6. Update the order status to `CONFIRMED` (or `PLACED` for Cash on Delivery)."

### D. Common Viva Questions & Short Answers
- **Why separate databases instead of one?** So each service owns its data and can be changed, scaled, or deployed independently (database-per-service pattern).
- **Why not Lombok?** Keeping plain getters and setters makes the code easy to read and debug without extra annotation plugins.
- **How do you handle bad inputs or missing IDs?** A `GlobalExceptionHandler` (`@RestControllerAdvice`) returns clean JSON errors with `400 Bad Request` or `404 Not Found` instead of raw stack traces.
- **How does Docker fit in?** Each service has a multi-stage `Dockerfile` and the root `docker-compose.yml` starts MySQL + all 6 services together.

---

## 3. Live Demo Sequence (5 Minutes)

1. **Open Eureka (`http://localhost:8761`)** — show all 5 services registered as `UP`.
2. **Open Storefront (`http://localhost:8085`)** — browse products, filter by category, search, open a product quick-view modal.
3. **Sign in** — click **Sign in** → **Fill sample customer account** (`aarav.sharma@example.com` / `pass1234`).
4. **Place an order** — add an item to the bag, pick a payment method (`UPI` / `COD`), click **Place order**.
5. **Show Orders tab** — point out the new order status (`CONFIRMED`) and `TXN-...` payment reference.
6. **Show Manage tab** — point out the reduced stock count, green service health pills, and registered users (and optionally add/edit/delete a quick test product).
7. **Show MySQL / Postman** — run `SELECT * FROM products;` in MySQL Workbench or hit a request in Postman to prove real persistence.

---

## 4. Localhost vs. Deploying Online — Which Do You Need?

- **For this Wipro / college mini-project evaluation: `localhost` is completely fine and standard.** Microservices assignments run 7 processes (MySQL + Eureka + Gateway + 4 services), so evaluators expect you to demonstrate them running locally on your laptop via VS Code / `start-all.ps1` / Docker Compose.
- **Do NOT deploy to a free cloud host** unless your guide specifically asks for a public link — free tiers usually limit memory/process counts and can't comfortably run 6 Spring Boot JVMs + MySQL together.
- **If you want to share it on another machine:** run `docker compose up --build` (uses `docker-compose.yml`) or zip/push the source code (excluding `.env` and `target/`).
