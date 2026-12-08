# IGNITIA 2027 — College Festival Platform

Full-stack IGNITIA 2027 festival website featuring a React + TypeScript + Vite frontend, Express + MongoDB authentication (Module 1), and Demo Registration + Razorpay TEST MODE payment verification.

## Docker Deployment (Recommended)

### Prerequisites
- Docker Desktop / Docker Engine with Docker Compose v2+

### 1. Configure Docker Environment Variables

```bash
cp .env.docker.example .env.docker
```

Edit `.env.docker` and set:
- `JWT_SECRET` — long random string (at least 64 characters)
- `RAZORPAY_KEY_ID` — Razorpay **TEST MODE** key (`rzp_test_...`)
- `RAZORPAY_KEY_SECRET` — Razorpay **TEST MODE** secret
- `RAZORPAY_WEBHOOK_SECRET` — optional Razorpay test webhook secret

> **Never commit `.env.docker` or `backend/.env` to GitHub.** Both are ignored in `.gitignore`.

### 2. Build & Start Containers

```bash
docker compose up -d --build
```

Services started:
- **`frontend`** (`http://localhost:8080`) — Nginx serving the built Vite SPA and proxying `/api/*` to the backend
- **`backend`** (`https://ignitia-2027-5tso.onrender.com`, or `http://localhost:5000` locally) — Node.js / Express REST API
- **`mongo`** — MongoDB 7 with persistent volume `mongo_data`

### 3. Verify Running Stack

```bash
docker compose ps
curl http://localhost:8080/api/health
```

### 4. Stop Containers

```bash
docker compose down
```

---

## Local Development (Without Docker)

- **Backend**: See [`backend/README.md`](./backend/README.md) (`cd backend && npm install && npm run dev`)
- **Frontend**: `npm install && npm run dev` (runs on `http://localhost:5173`)
- **Tests**: `cd backend && npm test`
