# IGNITIA 2027 Backend — Module 1: Authentication & Authorization

REST API backend for the **IGNITIA 2027** college festival platform, built with Node.js, Express, MongoDB, Mongoose, Zod, and HttpOnly cookie-based JWT authentication.

> **Scope:** Module 1 implements user registration, login, session profile retrieval, logout, JWT authentication middleware, role-based authorization middleware, centralized error handling, and health checks.

---

## Architecture & Folder Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js                 # Mongoose connection (server starts only after DB connects)
│   ├── controllers/
│   │   └── authController.js     # Zod validation, register, login, /me, logout logic
│   ├── middleware/
│   │   ├── authMiddleware.js     # Reads HttpOnly cookie, verifies JWT, loads active DB user
│   │   ├── roleMiddleware.js     # Reusable allowRoles(...roles) authorization guard
│   │   └── errorMiddleware.js    # AppError, 404 handler, centralized JSON error responses
│   ├── models/
│   │   └── User.js               # User schema, indexes, bcrypt pre-save hashing
│   ├── routes/
│   │   └── authRoutes.js         # /api/auth endpoints + rate limiting
│   ├── utils/
│   │   ├── generateToken.js      # JWT signing & cookie option helpers
│   │   └── setDevRole.js         # Development-only CLI script to change user roles
│   └── server.js                 # Express app setup, CORS, cookies, health check, startup
├── tests/
│   └── auth.test.js              # Automated integration tests for all 9 test scenarios
├── .env                          # Local environment variables (gitignored)
├── .env.example                  # Template environment variables
├── .gitignore
└── package.json
```

---

## Prerequisites & Installation

- **Node.js** `>= 20` (tested on Node v22)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas cluster)

Install dependencies inside `backend/`:

```bash
cd backend
npm install
```

---

## Environment Configuration

Copy `.env.example` to `.env` (already created if missing) and configure your values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

- **`MONGO_URI`**: Replace `your_mongodb_connection_string` with your local MongoDB URI (e.g. `mongodb://127.0.0.1:27017/ignitia_2027`) or MongoDB Atlas URI. The server will refuse to start if `MONGO_URI` is missing, left as placeholder, or unreachable.
- **`JWT_SECRET`**: Use a long random string (at least 32–64 characters). Never commit `.env`.
- **`FRONTEND_URL`**: Exact origin of the Vite frontend (`http://localhost:5173`). Supports a comma-separated list if needed. Wildcard `*` is never used with `credentials: true`.

---

## Starting the Server

Development mode (with `nodemon` auto-reload):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The deployed API runs at `https://ignitia-2027-5tso.onrender.com` (and locally on port `5000` by default).

---

## Cookie-Based JWT Authentication Workflow

1. **Registration (`POST /api/auth/register`)** creates a user with `role: "participant"` hardcoded (any `role` supplied by the client is ignored). Passwords are hashed with `bcryptjs` (salt rounds: `12`).
2. **Login (`POST /api/auth/login`)** verifies email + password via `bcrypt.compare()`, checks `isActive === true`, signs a JWT containing `{ id }`, and sets it in an `HttpOnly` cookie named `ignitia_token`:
   - `httpOnly: true` (inaccessible to client-side JavaScript / XSS)
   - `secure: true` when `NODE_ENV=production` (or overridden via `COOKIE_SECURE`)
   - `sameSite`: `"lax"` in development, `"none"` in production HTTPS for cross-origin frontends (or overridden via `COOKIE_SAME_SITE`)
   - `maxAge`: matched to `JWT_EXPIRES_IN`
3. **Protected Requests (`GET /api/auth/me`, etc.)** pass through `protect` (`authMiddleware.js`), which verifies the cookie JWT and loads the live user record from MongoDB (ensuring deactivated accounts or updated roles take effect immediately).
4. **Role Authorization (`allowRoles(...)`)** checks `req.user.role` from the verified database user (`participant`, `coordinator`, or `admin`).
5. **Logout (`POST /api/auth/logout`)** clears the `ignitia_token` cookie on that browser using matching cookie options.
   > **Important:** Clearing the cookie logs the user out on that browser, while the issued JWT itself remains cryptographically valid until `JWT_EXPIRES_IN` unless server-side token revocation is implemented.

---

## API Endpoints

Base URL: `https://ignitia-2027-5tso.onrender.com/api`

### 1. Health Check

- **GET** `/api/health`
- **Response (`200 OK`)**:

```json
{
  "success": true,
  "message": "IGNITIA Backend is running"
}
```

### 2. Register User

- **POST** `/api/auth/register`
- **Request Body**:

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "Rahul@123",
  "phone": "9876543210",
  "college": "ABC College"
}
```

- **Validation Rules**:
  - `name`: required, min 2 characters
  - `email`: required, valid email format, stored lowercase
  - `password`: min 8 characters, at least 1 uppercase, 1 lowercase, 1 number, 1 special character
  - `phone`, `college`: optional
  - `role`: **never accepted** from request body; always `"participant"`
- **Response (`201 Created`)**:

```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "665f...",
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "9876543210",
    "college": "ABC College",
    "role": "participant",
    "isActive": true,
    "createdAt": "2026-12-08T08:45:00.000Z"
  }
}
```

### 3. Login User

- **POST** `/api/auth/login`
- **Request Body**:

```json
{
  "email": "rahul@example.com",
  "password": "Rahul@123"
}
```

- **Response (`200 OK`)**: Sets `Set-Cookie: ignitia_token=...; HttpOnly; Path=/; SameSite=Lax`

```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "665f...",
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "9876543210",
    "college": "ABC College",
    "role": "participant",
    "isActive": true,
    "createdAt": "2026-12-08T08:45:00.000Z"
  }
}
```

### 4. Get Current User (Protected)

- **GET** `/api/auth/me`
- **Requires:** Valid `ignitia_token` cookie
- **Response (`200 OK`)**:

```json
{
  "success": true,
  "user": {
    "id": "665f...",
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "9876543210",
    "college": "ABC College",
    "role": "participant",
    "isActive": true,
    "createdAt": "2026-12-08T08:45:00.000Z"
  }
}
```

### 5. Logout User

- **POST** `/api/auth/logout`
- **Response (`200 OK`)**: Clears `ignitia_token` cookie

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Error Response Format

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

## Frontend Integration Notes (For Later)

When connecting the React/Vite frontend to `https://ignitia-2027-5tso.onrender.com/api`:

- **`fetch`**: pass `credentials: "include"` on all auth/protected requests.
- **Axios**: set `withCredentials: true`.
- **Never** store JWTs in `localStorage` or `sessionStorage`.
- Call `GET /api/auth/me` on app startup to restore the authenticated session.
- Call `POST /api/auth/logout` to clear the browser's authentication cookie.

---

## Testing

### Automated Integration Tests

Run the automated test suite (uses an isolated in-memory MongoDB instance):

```bash
npm test
```

### Manual Testing with Postman / Hoppscotch

1. Ensure MongoDB is running and `MONGO_URI` is set (in Render environment variables or `backend/.env`).
2. Start the server (or use the deployed Render backend).
3. Run Tests 1–8 against `https://ignitia-2027-5tso.onrender.com/api`:
   - `GET /api/health`
   - `POST /api/auth/register`
   - `POST /api/auth/register` (same email -> `409 Conflict`)
   - `POST /api/auth/login` (verify `ignitia_token` cookie is stored)
   - `POST /api/auth/login` (wrong password -> `401 Unauthorized`)
   - `GET /api/auth/me` (with cookie -> `200 OK`)
   - `GET /api/auth/me` (clear cookies -> `401 Unauthorized`)
   - `POST /api/auth/logout` (verify cookie cleared)
4. **TEST 9 (Role Protection in Development):**
   - While logged in as a `participant`, call `GET /api/auth/dev/admin-only` -> returns `403 Forbidden`.
   - Promote the test user from the terminal (never over HTTP):
     ```bash
     npm run dev:set-role -- rahul@example.com admin
     ```
   - Call `GET /api/auth/dev/admin-only` again -> returns `200 OK`.
   - Note: `/api/auth/dev/*` routes and `dev:set-role` are disabled in `NODE_ENV=production`.

---

## Demo Registration & Razorpay TEST MODE Payment Gateway

> **Academic Project Notice:** This integration runs exclusively in **Razorpay TEST MODE** (`rzp_test_*`). Live mode keys (`rzp_live_*`) are explicitly rejected by the backend, and no real money transactions are supported.

### Razorpay Environment Variables

Add your **TEST MODE** credentials from the Razorpay Dashboard to `backend/.env` (never commit `.env`):

```env
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
RAZORPAY_WEBHOOK_SECRET=your_test_webhook_secret
```

### Additional Backend Files

- `src/config/catalog.js` — Authoritative server-side registration categories & fee catalog (frontend amounts are never trusted)
- `src/config/razorpay.js` — Razorpay TEST MODE client enforcing `rzp_test_` keys only
- `src/models/Registration.js` — MongoDB registration record (`PENDING` / `SUCCESS` / `FAILED`)
- `src/models/Payment.js` — MongoDB Razorpay order & verification log (never stores card numbers or CVV)
- `src/controllers/registrationController.js` & `src/routes/registrationRoutes.js`
- `src/controllers/paymentController.js` & `src/routes/paymentRoutes.js`

### Registration & Payment Endpoints

All registration and payment endpoints reuse Module 1's `protect` middleware (`ignitia_token` HttpOnly cookie) and enforce registration ownership.

1. **`POST /api/registration`** (Protected)
   - Validates participant details (`fullName`, `email`, `phone`, `college`), registration category/item, and optional team details.
   - Computes authoritative fee on the backend (`catalog.js`) and saves a MongoDB registration record with `paymentStatus: "PENDING"`.
2. **`GET /api/registration/my`** & **`GET /api/registration/:id`** (Protected)
   - Retrieves registrations owned by the logged-in user.
3. **`POST /api/payment/create-order`** (Protected)
   - Body: `{ "registrationId": "..." }`
   - Verifies registration ownership and ensures it is not already `SUCCESS`.
   - Creates a Razorpay TEST MODE order using the backend-calculated `amountPaise` and saves a `PENDING` `Payment` record.
   - Returns `{ keyId, order, registration }` (never exposes `RAZORPAY_KEY_SECRET`).
4. **`POST /api/payment/verify`** (Protected)
   - Body: `{ "registrationId", "razorpay_order_id", "razorpay_payment_id", "razorpay_signature" }`
   - Verifies registration ownership, checks for duplicate verification (`409 Conflict`), and validates the HMAC SHA256 signature (`razorpay_order_id|razorpay_payment_id`) using `crypto.timingSafeEqual`.
   - Updates `Registration` and `Payment` to `SUCCESS` only on valid signature verification and returns `"Congratulations! Your IGNITIA registration is confirmed."`.
5. **`POST /api/payment/failure`** (Protected)
   - Records failed or user-cancelled Razorpay Checkout attempts and marks status as `FAILED`.
6. **`POST /api/payment/webhook`**
   - Verifies `x-razorpay-signature` against raw request body using `RAZORPAY_WEBHOOK_SECRET` and idempotently reconciles `payment.captured` / `payment.failed` events.

### Running Full Automated Tests

```bash
npm test
```

Runs both `tests/auth.test.js` (10 tests) and `tests/payment.test.js` (8 tests) against `mongodb-memory-server`.
