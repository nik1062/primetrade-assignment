# Primetrade.ai — Backend Developer Intern Assignment

A scalable REST API with JWT authentication, role-based access control (user/admin), and full CRUD on a **Tasks** entity — plus a basic React frontend to register, log in, and manage tasks through the API.

Built by: Nikunj (nik1062)

---

## 1. What the assignment actually asked for

Quoting the brief you were given, the deliverables were:

| # | Requirement | Status |
|---|---|---|
| 1 | User registration & login with password hashing + JWT | ✅ Done (bcrypt, JWT access + refresh tokens) |
| 2 | Role-based access (user vs admin) | ✅ Done (`user`/`admin`, enforced via middleware) |
| 3 | CRUD APIs for a secondary entity | ✅ Done (`Task` entity — create/read/update/delete) |
| 4 | API versioning, error handling, validation | ✅ Done (`/api/v1/...`, centralized error handler, `express-validator`) |
| 5 | API documentation (Swagger/Postman) | ✅ Done (Swagger UI at `/api-docs` + Postman collection) |
| 6 | Database schema (Postgres/MySQL/MongoDB) | ✅ Done (MongoDB + Mongoose schemas) |
| 7 | Basic frontend (React/Next/Vanilla JS) | ✅ Done (React + Vite + Tailwind) |
| 8 | Frontend: register/login, protected dashboard, CRUD, error/success messages | ✅ Done |
| 9 | Secure JWT handling, input sanitization/validation | ✅ Done (helmet, rate limiting, mongo-sanitize, xss-clean) |
| 10 | Scalable project structure | ✅ Done (layered: routes → controllers → models, versioned API) |
| 11 | Optional: caching/logging/Docker | ✅ Docker + docker-compose included; Morgan request logging included |
| 12 | GitHub repo with README | ✅ This repo/zip |
| 13 | Scalability note | ✅ See [Section 7](#7-scalability-note) below |

**Note on the job posting itself:** the message you pasted mixes this backend assignment with a separate "Frontend Developer Intern / Web3 trading intelligence" pitch that leans hard on urgency ("first come first serve," "don't wait"). That combination — free take-home work requested before any interview, paired with high-pressure language and a role that doesn't match the assignment — is a pattern worth being a little careful about. It doesn't mean it's fake, but it's worth quickly checking that Primetrade.ai is a real, verifiable company (LinkedIn, Glassdoor, a real website with a team page) before you sink more time in or share personal documents.

---

## 2. Tech Stack

**Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`, `express-mongo-sanitize`, `xss-clean`, `swagger-jsdoc` + `swagger-ui-express`, Morgan.

**Frontend:** React 18, Vite, React Router, Tailwind CSS, Axios (with auto access-token refresh via interceptors).

**Database:** MongoDB (works with a local instance or a free MongoDB Atlas cluster — no code changes needed, just the connection string).

---

## 3. Project Structure

```
primetrade-assignment/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection, Swagger config
│   │   ├── models/          # User.js, Task.js (Mongoose schemas)
│   │   ├── middleware/      # auth (JWT), roleCheck (RBAC), validate, errorHandler
│   │   ├── controllers/     # authController, taskController
│   │   ├── routes/v1/       # versioned routes: auth, tasks, admin
│   │   ├── utils/           # ApiError, asyncHandler, token generation, seedAdmin
│   │   ├── app.js           # Express app (middleware pipeline)
│   │   └── server.js        # Entry point
│   ├── postman_collection.json
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/axios.js         # Axios instance + auto token refresh
│   │   ├── context/AuthContext.jsx
│   │   ├── components/          # TaskForm, TaskList, Alert, ProtectedRoute
│   │   ├── pages/                # Login, Register, Dashboard
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docker-compose.yml       # backend + MongoDB, one command
└── README.md                # this file
```

This is deliberately layered (routes → controllers → models, with middleware cross-cutting concerns) so new modules — e.g. a `Product` or `Note` entity — can be added by copying the `Task` pattern without touching existing code.

---

## 4. Setup Instructions

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (`mongod`) **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster connection string
- npm

### 4.1 Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your local or Atlas connection string
- `JWT_SECRET` / `JWT_REFRESH_SECRET` — set these to long random strings (don't reuse the placeholders)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used only if you run the admin seed script

Run it:

```bash
npm run dev          # starts on http://localhost:5000 with nodemon
# or
npm start             # production start
```

Optional — create an admin account to test role-based access:

```bash
npm run seed:admin
```

Verify it's up:
- Health check: `GET http://localhost:5000/health`
- Swagger docs: `http://localhost:5000/api-docs`

### 4.2 Frontend

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL defaults to http://localhost:5000/api/v1
npm run dev              # starts on http://localhost:5173
```

Open `http://localhost:5173` → Register a new account → you land on the dashboard → create/edit/delete tasks. Log in with the seeded admin account to see all users' tasks (admin view).

### 4.3 One-command backend + DB (Docker)

```bash
# from the project root
JWT_SECRET=$(openssl rand -hex 32) JWT_REFRESH_SECRET=$(openssl rand -hex 32) docker compose up --build
```

This starts MongoDB + the backend together. Run the frontend separately with `npm run dev` as above.

---

## 5. API Overview

Base URL: `http://localhost:5000/api/v1`

Full interactive documentation: **`/api-docs`** (Swagger UI, generated from JSDoc comments in the route files — always in sync with the code).
Also included: **`backend/postman_collection.json`** — import into Postman, it auto-captures your access/refresh tokens and task IDs into collection variables as you run requests, so you can go Register → Login → Create Task → Get Tasks → Update → Delete without manually copying tokens.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user (always created with `role: user`) |
| POST | `/auth/login` | Public | Log in, returns access + refresh JWT |
| POST | `/auth/refresh` | Public | Exchange refresh token for new access token |
| POST | `/auth/logout` | Private | Invalidates the stored refresh token |
| GET | `/auth/me` | Private | Get current user's profile |
| POST | `/tasks` | Private | Create a task (owned by requester) |
| GET | `/tasks` | Private | List tasks — own tasks for `user`, all tasks for `admin`; supports `?status=`, `?priority=`, `?page=`, `?limit=` |
| GET | `/tasks/:id` | Private (owner/admin) | Get one task |
| PUT | `/tasks/:id` | Private (owner/admin) | Update a task |
| DELETE | `/tasks/:id` | Private (owner/admin) | Delete a task |
| GET | `/admin/users` | Admin only | List all users — demonstrates RBAC explicitly |

All private routes require `Authorization: Bearer <accessToken>`.

**Consistent response shape:**
```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "...", "errors": [ { "field": "email", "message": "..." } ] }
```

---

## 6. Security & Validation Choices

- **Password hashing:** bcrypt, salt rounds 12, on a Mongoose `pre('save')` hook. Passwords are `select: false` — never returned by any query unless explicitly requested.
- **JWT strategy:** short-lived access token (default 1 day) + longer-lived refresh token (default 7 days), refresh token stored server-side per user so it can be invalidated on logout. The frontend Axios instance auto-refreshes on a 401 and retries the original request, queuing concurrent requests during the refresh.
- **RBAC:** a single `restrictTo(...roles)` middleware, plus explicit ownership checks in the Task controller (a `user` can only touch their own tasks; `admin` can touch all).
- **Input validation:** `express-validator` chains on every write route (register, login, task create/update), collected into one centralized 422 response via a `validate` middleware — routes stay declarative.
- **Sanitization:** `express-mongo-sanitize` (strips `$`/`.` operators to block NoSQL injection) and `xss-clean` (strips malicious HTML/script from input).
- **Rate limiting:** global limiter (300 req/15 min) plus a stricter limiter on `/auth/login` and `/auth/register` (20 req/15 min) to slow brute-force attempts.
- **Headers:** `helmet()` sets sane security headers by default.
- **Error handling:** every async route is wrapped (`asyncHandler`), a custom `ApiError` class carries HTTP status codes, and a single centralized error-handling middleware normalizes Mongoose errors (bad ObjectId, duplicate key, validation) into consistent JSON — stack traces only ever leak in `development`.

---

## 7. Scalability Note

For a real production rollout beyond this assignment scope, the natural next steps:

- **Horizontal scaling:** the API is stateless (no in-memory sessions — auth is JWT-based), so it can run as multiple instances behind a load balancer (NGINX / AWS ALB) with no sticky-session requirement.
- **Caching:** add Redis in front of read-heavy endpoints (e.g. `GET /tasks` listing, `GET /admin/users`) with short TTLs, and use Redis for the refresh-token store instead of embedding it on the User document — this also makes token revocation instant across instances.
- **Database:** current indexes cover the access patterns used today (`owner + status` compound index on Task, unique index on User email). At larger scale: read replicas for MongoDB, and consider sharding by `owner` if the Tasks collection grows very large.
- **Service boundaries:** Auth and Tasks are already cleanly separated at the route/controller level in this codebase, so if the system grows, Auth could be split into its own microservice (issuing/validating JWTs that other services trust) without touching Task logic.
- **Observability:** swap Morgan for structured logging (pino/winston) shipped to a log aggregator, add request tracing (OpenTelemetry), and health/readiness probes for orchestration (Kubernetes).
- **CI/CD:** Dockerfile is already included; the natural next step is a GitHub Actions pipeline (lint → test → build image → push → deploy) similar to what's used in Nikunj's ColdMailForge project.

---

## 8. What to submit

Per the assignment's instructions: **submit via the Google Form shared, not email.** Include:
1. Link to the GitHub repo (push this project — `git init`, commit, push to a new repo)
2. Confirm the README covers setup + what was delivered (this file does)
3. Mention the Swagger docs URL and Postman collection in your submission notes
