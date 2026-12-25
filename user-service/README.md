# Module 1 — User Service

**Package:** `com.ecommerce.userservice`  
**Port:** `8082`  
**Database:** `userdb` (table: `users`)

Handles customer registration, BCrypt login authentication, and profile CRUD. Password hashes are marked `WRITE_ONLY` so they are never exposed in JSON responses.

## Run Independently
```powershell
mvn spring-boot:run
```
