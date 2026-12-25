# Module 2 — Product Service

**Package:** `com.ecommerce.productservice`  
**Port:** `8081`  
**Database:** `productdb` (table: `products`)

Handles product catalog CRUD, category/search filtering, input validation, and inventory deduction (`PUT /api/products/{id}/reduce-stock`).

## Run Independently
```powershell
mvn spring-boot:run
```
