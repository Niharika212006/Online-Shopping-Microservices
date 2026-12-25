# Module 4 — Payment Service

**Package:** `com.ecommerce.paymentservice`  
**Port:** `8084`  
**Database:** `paymentdb` (table: `payments`)

Simulates payment processing (`UPI`, `CARD`, `NET_BANKING`, `COD`) and creates unique `TXN-XXXXXXXX` references. Never collects or stores real card or bank details.

## Run Independently
```powershell
mvn spring-boot:run
```
