# Vanguard Ops — Spring Boot Backend

Java Spring Boot REST API with JPA/Hibernate and MySQL 8.0 persistence for the Factory Management System.

## Structure
- `src/main/java/com/vanguardops/factory/config/` — CORS configuration and idempotent startup demo seeder
- `src/main/java/com/vanguardops/factory/controllers/` — REST endpoints (`/api/employees`, `/api/machines`, `/api/production`, `/api/maintenance`, `/api/safety`, `/api/dashboard`)
- `src/main/java/com/vanguardops/factory/services/` — Validation, duplicate checks, completion calculations, and maintenance-to-machine status syncing
- `src/main/java/com/vanguardops/factory/repositories/` — Spring Data JPA repositories
- `src/main/java/com/vanguardops/factory/models/` — JPA entities mapped to MySQL tables

## Configuration
Set environment variables (see `.env.example`):
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/factory_management?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

## Run & Test
```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```
