# CampusFlow Registration Workflow

CampusFlow is a native full-stack student registration system built with React, FastAPI, Spring Boot, Node.js, PostgreSQL, and MongoDB.

## Final Technology Stack

- Frontend: React with Vite and npm
- API gateway: FastAPI with pip and venv
- Registration backend: Spring Boot with Maven
- Task service: Node.js with Express, Mongoose, and npm
- Relational database: PostgreSQL
- Document database: MongoDB
- Configuration: `.env` files, `application.properties`, and native OS environment variables

## Updated Folder Structure

```text
DBMS PROJECT/
  backend/
    pom.xml
    src/main/java/com/campusflow/registration/
    src/main/resources/application.properties
  db/
    schema.sql
    seed.sql
  docs/
    architecture.md
    data-modeling.md
    problem-understanding.md
  frontend/
    package.json
    vite.config.js
    index.html
    src/
      api.js
      main.jsx
    css/
      styles.css
  gateway/
    .env.example
    main.py
    requirements.txt
  NodeJs/
    .env.example
    package.json
    main.js
    config/
      db.js
      controllers/
```

## Updated Architecture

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

The React app sends all HTTP requests to `/api`. FastAPI is the client-facing gateway. Registration and JWT flows are handled by Spring Boot. Task-style document CRUD is handled by Node.js and MongoDB.

## Environment Variables

### Spring Boot

Configured in `backend/src/main/resources/application.properties` or native OS variables:

```properties
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/registration_db
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=postgres
APP_JWT_SECRET=ThisIsAReviewSafeJwtSecretKeyForCampusFlow12345
APP_JWT_EXPIRATION_MS=86400000
```

### FastAPI

Create `gateway/.env` from `gateway/.env.example`:

```env
BACKEND_URLS=http://127.0.0.1:8001/api
TASK_SERVICE_URLS=http://127.0.0.1:5000/api
```

### Node.js

Create `NodeJs/.env` from `NodeJs/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusflow
CORS_ORIGIN=http://127.0.0.1:5173
```

## Development Workflow

1. Start PostgreSQL and MongoDB using native local installations.
2. Start Spring Boot on `127.0.0.1:8001`.
3. Start Node.js task service on `127.0.0.1:5000`.
4. Start FastAPI gateway on `127.0.0.1:8000`.
5. Start React dev server on `127.0.0.1:5173`.
6. Use the React UI at `http://127.0.0.1:5173`.

## Local Setup Instructions

### 1. PostgreSQL

Create and seed the database:

```powershell
createdb -U postgres registration_db
psql -U postgres -d registration_db -f db/schema.sql
psql -U postgres -d registration_db -f db/seed.sql
```

Default accounts:

- Admin: `admin@college.edu` / `Admin@123`
- Student: `student@college.edu` / `Student@123`

### 2. MongoDB

Start the native MongoDB service, then verify connectivity:

```powershell
mongosh mongodb://127.0.0.1:27017/campusflow
```

### 3. Spring Boot

```powershell
cd backend
mvn spring-boot:run
```

Health check:

```powershell
Invoke-RestMethod http://127.0.0.1:8001/api/health
```

### 4. Node.js Task Service

```powershell
cd NodeJs
copy .env.example .env
npm install
npm start
```

Health check:

```powershell
Invoke-RestMethod http://127.0.0.1:5000/health
```

### 5. FastAPI Gateway

```powershell
cd gateway
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --host 127.0.0.1 --port 8000
```

Gateway checks:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
Invoke-RestMethod http://127.0.0.1:8000/api/tasks
```

### 6. React Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

## Native Production Build

Build the React app:

```powershell
cd frontend
npm ci
npm run build
```

Start FastAPI after the build. The gateway serves `frontend/dist` when it exists:

```powershell
cd gateway
.\.venv\Scripts\Activate.ps1
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Staging And Production Deployment

1. Install Java 17+, Maven, Python 3.11+, Node.js 20+, PostgreSQL, and MongoDB on the target server.
2. Create PostgreSQL database `registration_db`.
3. Apply `db/schema.sql` and `db/seed.sql` with `psql`.
4. Configure `backend/src/main/resources/application.properties` or OS environment variables for PostgreSQL and JWT settings.
5. Create `gateway/.env` with backend and task service URLs.
6. Create `NodeJs/.env` with MongoDB connection details and allowed frontend origin.
7. Build Spring Boot with `mvn clean package`.
8. Build React with `npm ci` and `npm run build`.
9. Install FastAPI dependencies inside a Python virtual environment.
10. Run Spring Boot, Node.js, and FastAPI as native OS services.
11. Place a native web server or load balancer in front of FastAPI if public HTTPS termination is required.

## CI/CD Workflow Without Container Build Steps

1. Checkout source.
2. Install Node.js, Java, Maven, and Python in the CI runner.
3. Run frontend checks:

```powershell
cd frontend
npm ci
npm run build
npm audit --omit=dev
```

4. Run Node.js service checks:

```powershell
cd NodeJs
npm ci
npm test
npm audit --omit=dev
```

5. Run FastAPI checks:

```powershell
cd gateway
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m py_compile main.py test.py
```

6. Run Spring Boot checks:

```powershell
cd backend
mvn clean test
mvn clean package
```

7. Publish the Spring Boot JAR, React `dist`, FastAPI source, Node.js source, and SQL scripts as release artifacts.
8. Apply database migrations with `psql`.
9. Copy artifacts to the target server.
10. Restart native OS services.

## Functional Verification

1. Register or login as a student.
2. Submit the multi-step registration form.
3. Confirm the application appears in the dashboard.
4. Login as admin.
5. Approve or reject an application.
6. Create and list task records through `/api/tasks`.

## API Routes

- Registration auth: `/api/auth/register`, `/api/auth/login`
- Registration applications: `/api/applications`
- Registration health: `/api/health`
- MongoDB task CRUD: `/api/tasks`
