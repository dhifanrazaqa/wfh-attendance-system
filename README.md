# WFH Attendance & Employee Monitoring System

Web application for daily Work From Home (WFH) attendance and HRD employee monitoring, built with a NestJS microservices backend (TCP) and a React TypeScript frontend.

## Tech Stack

- **Backend**: NestJS (Monorepo), TypeScript, TypeORM, MySQL 8, JWT + Passport, Multer, Swagger
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Axios, React Router
- **Infrastructure**: Docker Compose (MySQL 8)

## Architecture

The backend is structured as a NestJS monorepo with three apps and one shared library (`libs/common`):

- `api-gateway` (`apps/backend`, HTTP port `3000`): entry point for the web client. Handles JWT auth, role-based access control (`EMPLOYEE` / `HRD`), file uploads (`/uploads`), response formatting, and Swagger docs.
- `employee-service` (`apps/employee-service`, TCP port `3001`): owns the `employees` table, handles login validation (`bcrypt`), auto-seeding demo accounts, and employee CRUD / soft delete.
- `attendance-service` (`apps/attendance-service`, TCP port `3002`): owns the `attendances` table, handles daily check-in/check-out, personal history, and monitoring queries.

![Architecture Diagram](requirements/architecture-diagram.png)

More details on requirements, database schema, and API contracts can be found in [requirements/prd-trd-wfh-attendance.md](requirements/prd-trd-wfh-attendance.md).

## Features

**Employee (`EMPLOYEE`)**
- Login with email and password
- Daily WFH Check-In (server timestamp + required photo via file upload or browser webcam) and Check-Out (optional photo & notes)
- Personal attendance history with photo preview

**HRD Admin (`HRD`)**
- Master employee management: search, filter by status, create, update, and activate/deactivate accounts (soft delete)
- View-only attendance monitoring: today's attendance summary, filter by date or employee name, and full-size photo preview

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose

### 1. Start MySQL

```bash
docker compose up -d
```

### 2. Setup & Run Backend

```bash
cd backend
cp .env.example .env
npm install
npm run start:all
```

This starts all three services concurrently:
- API Gateway: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api/docs`
- Employee Service: TCP `3001`
- Attendance Service: TCP `3002`

> On first startup, `employee-service` automatically creates the tables and seeds the demo accounts below if the `employees` table is empty.

### 3. Setup & Run Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| HRD | `hrd@company.com` | `Password123!` |
| Employee | `budi@company.com` | `Password123!` |
| Employee | `siti@company.com` | `Password123!` |

## Running Tests

Backend unit tests (Jest):

```bash
cd backend
npm test
```

Frontend typecheck & build:

```bash
cd frontend
npm run build
```
