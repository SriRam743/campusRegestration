# Architecture And Justification

## System Architecture

```text
React Frontend
  -> FastAPI Gateway
    -> Spring Boot Registration Service
      -> PostgreSQL

React Frontend
  -> FastAPI Gateway
    -> Node.js Task Service
      -> MongoDB
```

## Layer Responsibilities

### React Frontend

- Provides login, registration, dashboard, wizard, and admin review screens.
- Stores JWT and user summary in browser local storage.
- Sends all API requests to the FastAPI gateway through `/api`.
- Uses npm and Vite for local development and production builds.

### FastAPI Gateway

- Provides one client-facing API origin.
- Serves the built React app from `frontend/dist` for production runs.
- Proxies registration endpoints to Spring Boot.
- Proxies task endpoints to the Node.js service.
- Reads service URLs from `gateway/.env` or native OS environment variables.

### Spring Boot Registration Service

- Owns authentication, JWT creation, authorization, registration validation, and application workflow rules.
- Uses Spring Security for stateless JWT protection.
- Uses Spring Data JPA repositories for PostgreSQL persistence.
- Reads database and JWT settings from `application.properties` or native OS environment variables.

### PostgreSQL

- Stores normalized relational data for users, student profiles, and registration applications.
- Enforces uniqueness, foreign keys, and status constraints.
- Is initialized with `db/schema.sql` and `db/seed.sql` through native `psql`.

### Node.js Task Service

- Provides Express routes for task-style document CRUD.
- Uses Mongoose for MongoDB access.
- Reads MongoDB settings from `NodeJs/.env` or native OS environment variables.

### MongoDB

- Stores flexible task documents.
- Supports document-oriented extensions such as activity records, content metadata, and operational logs.

## Request Flow

1. Browser opens the React app.
2. React sends `/api/auth/**` and `/api/applications/**` requests to FastAPI.
3. FastAPI forwards registration requests to Spring Boot.
4. Spring Boot validates JWT and reads or writes PostgreSQL.
5. React sends `/api/tasks/**` requests to FastAPI.
6. FastAPI forwards task requests to Node.js.
7. Node.js reads or writes MongoDB.

## Security Model

- Spring Boot generates JWTs after successful login.
- React attaches JWTs as `Authorization: Bearer <token>`.
- FastAPI forwards authorization headers unchanged.
- Spring Boot enforces role-based access for `ADMIN` and `STUDENT`.
- Database credentials and JWT secrets are configured outside source code for real deployments.

## Runtime Ports

- React development server: `5173`
- FastAPI gateway: `8000`
- Spring Boot registration service: `8001`
- Node.js task service: `5000`
- PostgreSQL: `5432`
- MongoDB: `27017`

## Native Deployment Model

Each service runs directly on the host or managed server runtime:

- React is built with `npm run build`.
- FastAPI runs with `uvicorn`.
- Spring Boot runs from a Maven-built JAR.
- Node.js runs with `node main.js`.
- PostgreSQL and MongoDB run as native database services.

Configuration is supplied through `.env` files, `application.properties`, and native OS environment variables.
