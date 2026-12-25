# Module 5 — Eureka Server (Service Discovery)

**Package:** `com.ecommerce.discoveryserver`  
**Port:** `8761`  
**Dashboard:** http://localhost:8761

This module is the **Eureka Service Discovery Server** required by the assignment. Every other microservice (`product-service`, `user-service`, `order-service`, `payment-service`, and `api-gateway`) registers itself here on startup so services can look each other up by name instead of hardcoded host/port URLs.

## Files
- `pom.xml` — Spring Cloud Netflix Eureka Server + Actuator
- `src/main/java/com/ecommerce/discoveryserver/DiscoveryServerApplication.java` — annotated with `@EnableEurekaServer`
- `src/main/resources/application.properties` — configured as standalone registry (`register-with-eureka=false`, `fetch-registry=false`)
- `Dockerfile` — multi-stage Java 21 container build

## Run Independently
```powershell
mvn spring-boot:run
```
