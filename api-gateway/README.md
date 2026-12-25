# Module 6 — API Gateway (Centralized API Access)

**Package:** `com.ecommerce.apigateway`  
**Default Port:** `8080` *(uses `8085` locally when `8080` is occupied by another service)*  
**Storefront UI:** http://localhost:8080 (or http://localhost:8085)

This module is the **Spring Cloud API Gateway** providing centralized API access for the entire Online Shopping application. Clients (browser storefront and Postman) talk to one entry point, and the gateway routes each request dynamically using Eureka load-balanced URIs (`lb://...`):

| Incoming Path | Target Service |
|---|---|
| `/api/products/**` | `lb://product-service` (`:8081`) |
| `/api/users/**` | `lb://user-service` (`:8082`) |
| `/api/orders/**` | `lb://order-service` (`:8083`) |
| `/api/payments/**` | `lb://payment-service` (`:8084`) |

It also configures global CORS and serves the **CartNest** web storefront (`src/main/resources/static/`).

## Files
- `pom.xml` — Spring Cloud Gateway + Eureka Client + Actuator
- `src/main/java/com/ecommerce/apigateway/ApiGatewayApplication.java`
- `src/main/java/com/ecommerce/apigateway/config/GatewayConfig.java` — root route `/` → `index.html` and CORS filter
- `src/main/resources/application.yml` — route predicates and Eureka client config
- `src/main/resources/static/` — `index.html`, `styles.css`, `app.js`, and `images/`
- `Dockerfile` — multi-stage Java 21 container build

## Run Independently
```powershell
mvn spring-boot:run
# Or specify another port if 8080 is busy:
mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8085
```
