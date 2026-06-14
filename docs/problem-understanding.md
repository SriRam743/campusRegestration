# Problem Understanding

## Problem Statement

Students need a guided registration workflow that supports account creation, secure login, multi-step application submission, status tracking, and admin review. The system also includes a MongoDB-backed task service for flexible document CRUD behind the same API gateway.

## Functional Requirements

- Register and login users.
- Issue JWTs after successful authentication.
- Enforce `ADMIN` and `STUDENT` roles.
- Let students submit multi-step registration applications.
- Let students view and delete their own applications.
- Let admins review all applications.
- Let admins update application status.
- Store registration data in PostgreSQL.
- Store task documents in MongoDB.
- Route all browser API calls through FastAPI.
- Provide a React frontend for the user workflow.

## Core Entities

- User
- Role
- Student profile
- Registration application
- Application status
- Task document

## Main Workflow

1. User opens the React app.
2. User registers or logs in.
3. Spring Boot authenticates credentials and returns a JWT.
4. Student completes the registration wizard.
5. Spring Boot validates and saves profile plus application data in PostgreSQL.
6. Student tracks submitted applications.
7. Admin reviews submitted applications.
8. Admin updates status to `PENDING`, `APPROVED`, or `REJECTED`.
9. Task records are created and queried through the Node.js service and MongoDB.

## Non-Functional Requirements

- Keep one browser-facing API origin through FastAPI.
- Keep database credentials and secrets out of committed source code.
- Use native toolchains for development, testing, and production operation.
- Preserve clear service boundaries between frontend, gateway, registration backend, task service, and databases.
