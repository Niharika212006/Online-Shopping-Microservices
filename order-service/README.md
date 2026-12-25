# Module 3 — Order Service

**Package:** `com.ecommerce.orderservice`  
**Port:** `8083`  
**Database:** `orderdb` (table: `orders`)

Manages customer orders and status transitions (`PENDING`, `CONFIRMED`, `PLACED`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Uses **OpenFeign** clients (`UserClient`, `ProductClient`, `PaymentClient`) to coordinate with the other services through Eureka.

## Run Independently
```powershell
mvn spring-boot:run
```
