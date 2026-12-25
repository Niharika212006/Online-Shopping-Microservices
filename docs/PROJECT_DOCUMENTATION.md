# Project Documentation — Online Shopping Microservices Application

## 1. Objective

To design, build, integrate, and test a real-world **Online Shopping Application (CartNest)** using **Spring Boot Microservices Architecture**, where each business capability runs independently with its own MySQL database and communicates over REST APIs.

## 2. Technology Stack

- **Language:** Java 21 LTS
- **Framework:** Spring Boot 3.3.5
- **Cloud Components:** Spring Cloud 2023.0.3 (Netflix Eureka, Spring Cloud Gateway, OpenFeign)
- **Database:** MySQL 8.4 (4 separate schemas)
- **Build Tool:** Apache Maven 3.9.9
- **IDE:** Visual Studio Code
- **API Testing:** Postman
- **Containerization:** Docker & Docker Compose
- **Frontend:** Responsive HTML5, modern CSS (Grid, Flexbox, CSS variables), Vanilla JavaScript

## 3. Architecture Overview

![Architecture Diagram](architecture-diagram.svg)

```mermaid
flowchart TB
    Client["Browser Storefront / Postman"] -->|HTTP :8080| GW["API Gateway (:8080)"]
    GW -.->|discover| Eureka["Eureka Server (:8761)"]
    GW -->|/api/products/**| PS["Product Service (:8081)"]
    GW -->|/api/users/**| US["User Service (:8082)"]
    GW -->|/api/orders/**| OS["Order Service (:8083)"]
    GW -->|/api/payments/**| PAY["Payment Service (:8084)"]

    OS -->|OpenFeign: verify user| US
    OS -->|OpenFeign: check & reduce stock| PS
    OS -->|OpenFeign: record payment| PAY

    PS --> DB1[("productdb")]
    US --> DB2[("userdb")]
    OS --> DB3[("orderdb")]
    PAY --> DB4[("paymentdb")]
```

### How an Order Flows End-to-End

1. Customer signs in (or registers) via `POST /api/users/login` or `POST /api/users`.
2. Customer browses products fetched from `GET /api/products`, adds items to the bag, picks a delivery address and simulated payment method (`UPI`, `CARD`, `NET_BANKING`, or `COD`), and clicks **Place order**.
3. `api-gateway` (`:8080`) forwards `POST /api/orders` to `order-service` (`:8083`) using Eureka service name `lb://order-service`.
4. `order-service` uses **OpenFeign** to:
   - Fetch customer details from `user-service` (`GET /api/users/{id}`).
   - Fetch product price and verify stock from `product-service` (`GET /api/products/{id}`).
   - Save the order as `PENDING` inside `orderdb` to generate the `orderId`.
   - Deduct inventory in `product-service` (`PUT /api/products/{id}/reduce-stock`).
   - Call `payment-service` (`POST /api/payments`) which creates a unique `TXN-XXXXXXXX` reference in `paymentdb`.
   - Update order status to `CONFIRMED` (or `PLACED` for Cash on Delivery) and save.

## 4. Microservice Responsibilities & REST Endpoints

### Product Service (`:8081` · `productdb`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/products` | Add a new product (returns `201 Created`) |
| `GET` | `/api/products` | List products (supports `?category=` and `?search=`) |
| `GET` | `/api/products/{id}` | Get one product by ID |
| `PUT` | `/api/products/{id}` | Update product details |
| `PUT` | `/api/products/{id}/reduce-stock?quantity=N` | Deduct stock when an order is placed |
| `DELETE` | `/api/products/{id}` | Delete product (returns `204 No Content`) |

### User Service (`:8082` · `userdb`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/users` | Register a new customer (BCrypt password hashing) |
| `POST` | `/api/users/login` | Validate credentials and return user profile |
| `GET` | `/api/users` | List registered users (passwords omitted) |
| `GET` | `/api/users/{id}` | Get user by ID |
| `PUT` | `/api/users/{id}` | Update profile details |
| `DELETE` | `/api/users/{id}` | Delete user account |

### Order Service (`:8083` · `orderdb`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/orders` | Place order (calls User, Product, and Payment services) |
| `GET` | `/api/orders` | List all orders (newest first) |
| `GET` | `/api/orders/{id}` | Get order by ID |
| `GET` | `/api/orders/user/{userId}` | Get orders for a specific user |
| `PUT` | `/api/orders/{id}/status` | Update status (`CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |

### Payment Service (`:8084` · `paymentdb`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/payments` | Process simulated payment & generate transaction ref |
| `GET` | `/api/payments` | List all payment records |
| `GET` | `/api/payments/{id}` | Get payment by ID |
| `GET` | `/api/payments/order/{orderId}` | Get payment linked to an order |
| `GET` | `/api/payments/user/{userId}` | Get payments by customer |

## 5. Key Code Walkthrough (For Evaluation / Viva)

- **Why separate databases?** In microservices, each service owns its data so teams can deploy and scale services independently without tight database coupling.
- **Why plain getters/setters instead of Lombok?** Easy to read, debug, and explain without requiring IDE annotation processor plugins.
- **Why `GlobalExceptionHandler`?** Converts validation errors (`400`), missing records (`404`), and Feign failures into clear JSON messages instead of stack traces.
- **Why `@JsonProperty(access = WRITE_ONLY)` on `User.password`?** Allows password input during registration while making sure hashes never leak in API responses.
- **How does `api-gateway` handle routing?** Uses Spring Cloud Gateway routes (`lb://service-name`) resolved dynamically through Eureka instead of hardcoded IP/port strings.

## 6. Database Scripts

Located under `sql/`:
- `01_create_databases.sql` — creates `productdb`, `userdb`, `orderdb`, and `paymentdb`.
- `02_schema.sql` — creates `products`, `users`, `orders`, and `payments` tables.
- `03_sample_data.sql` — seeds 8 sample products and 2 test users.

## 7. Running & Testing

1. Configure `.env` from `.env.example`.
2. Execute the three SQL scripts against MySQL 8.4.
3. Run `.\start-all.ps1` (or launch each service with `mvn spring-boot:run`).
4. Verify all 5 client services appear as `UP` on http://localhost:8761.
5. Open http://localhost:8080 to use the CartNest storefront.
6. Import `postman/Online-Shopping-Microservices.postman_collection.json` to test every REST endpoint.
