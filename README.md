# FacInfo — Factory Information System

Full-stack **FacInfo (Factory Information System)** built with a separated **React + Vite + Tailwind CSS** frontend, **Java Spring Boot** REST backend, and **MySQL 8.0** database.

---

## Project Structure

```text
FACTORY/
├── frontend/                  # React + Vite + Tailwind CSS frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/        # AppShell, Modal, AnimatedCounter
│   │   ├── context/           # FactoryContext (REST API state sync)
│   │   ├── pages/             # Dashboard, Employees, Shifts, Machines, Production, Maintenance, Safety, Analytics, Settings, Login
│   │   ├── services/          # api.js REST client
│   │   └── styles/
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── backend/                   # Java Spring Boot 3 REST API
│   ├── .mvn/wrapper/          # Maven Wrapper (no global mvn required)
│   ├── src/main/java/com/vanguardops/factory/
│   │   ├── config/            # CorsConfig, idempotent DataSeeder
│   │   ├── controllers/       # REST controllers (/api/*)
│   │   ├── dto/               # Request & Dashboard response DTOs
│   │   ├── exception/         # GlobalExceptionHandler, ApiException
│   │   ├── models/            # JPA entities (employees, machines, production_records, maintenance_requests, safety_incidents)
│   │   ├── repositories/      # Spring Data JPA repositories
│   │   └── services/          # Business logic, validation, status sync
│   ├── src/main/resources/application.properties
│   ├── src/test/              # MockMvc end-to-end integration tests
│   ├── .env.example
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── README.md
│
├── database/
│   ├── schema.sql             # MySQL 8.0 tables (idempotent CREATE IF NOT EXISTS)
│   └── sample_data.sql        # Idempotent demo seed data (INSERT IGNORE)
│
└── README.md
```

---

## Prerequisites

- **Node.js** 18+ (tested with `v24.16.0`) and **npm**
- **Java JDK** 21+ (tested with `JDK 26.0.1` targeting Java 21 bytecode via Maven Wrapper)
- **MySQL Server 8.0** running on `localhost:3306`

---

## 1. Database Setup (MySQL 8.0)

Start your MySQL service (`MySQL80`) and run the schema and sample data scripts (or let Spring Boot auto-create missing tables & seed empty tables on first boot):

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\schema.sql
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\sample_data.sql
```

Both SQL scripts are safe to run multiple times without dropping or duplicating existing records.

---

## 2. Start the Backend (`backend/`)

Set your MySQL credentials as environment variables (do not commit passwords):

```powershell
cd backend
$env:DB_URL="jdbc:mysql://localhost:3306/factory_management?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"

.\mvnw.cmd spring-boot:run
```

Backend API runs on **http://localhost:8080**.

### Run Backend Integration Tests
```powershell
cd backend
.\mvnw.cmd test
```

---

## 3. Start the Frontend (`frontend/`)

In a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:5173** and connects to `http://localhost:8080/api` (configurable via `VITE_API_BASE_URL` in `frontend/.env`).

---

## REST API Endpoints

| Module | Endpoints |
| :--- | :--- |
| **Dashboard** | `GET /api/dashboard` |
| **Employees** | `GET /api/employees`, `POST /api/employees`, `PUT /api/employees/{id}`, `DELETE /api/employees/{id}` |
| **Machines** | `GET /api/machines`, `GET /api/machines/{id}`, `POST /api/machines`, `PUT /api/machines/{id}`, `DELETE /api/machines/{id}` |
| **Production** | `GET /api/production`, `POST /api/production` |
| **Maintenance** | `GET /api/maintenance`, `POST /api/maintenance`, `PUT /api/maintenance/{id}` |
| **Safety** | `GET /api/safety`, `POST /api/safety`, `PUT /api/safety/{id}` |

---

## Demo Walkthrough

1. Open **Main Dashboard** (`/dashboard`) to inspect live KPI cards, 7-day production chart, machine status breakdown, pending maintenance, unresolved safety incidents, and live activity feed.
2. Open **Employees** (`/employees`) → add a new employee (try submitting a duplicate Employee ID to verify validation), edit details, or deactivate/delete.
3. Open **Machines** (`/machines`) → register a machine and switch its status (`Running`, `Idle`, `Under Maintenance`, `Fault`).
4. Open **Production** (`/production`) → log a daily production record and see completion `% = (Actual / Target) × 100` and the 7-day chart update.
5. Open **Maintenance** (`/maintenance`) → create a request for a machine (automatically sets the machine to `Under Maintenance`), then mark it `Completed` (restores the machine to `Running`).
6. Open **Safety & Incidents** (`/safety`) → report a safety incident and update its status (`Open` → `Investigating` → `Resolved`).
7. Return to **Main Dashboard** and refresh the browser — all changes persist in MySQL.
