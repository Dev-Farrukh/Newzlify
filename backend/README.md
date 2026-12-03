# Newszify Backend

REST API backend for **Newszify** built with Express 5, MongoDB (Mongoose), and JWT authentication.

## Features

- **JWT Authentication** (`/api/v1/auth`):
  - Register, login, refresh token rotation with reuse detection, single-session logout, logout all devices, and current user profile (`/me`).
  - Passwords hashed with Node `crypto.scrypt` and verified with `crypto.timingSafeEqual`.
  - Temporary account lockout after 5 consecutive failed login attempts.
  - `httpOnly` refresh token cookies (`refreshToken`).
- **Opportunities & Hackathons APIs** (`/api/v1/opportunities`, `/api/v1/hackathons`):
  - Full CRUD (`POST`, `GET`, `PUT`/`PATCH`, `DELETE`).
  - Filtering (`status`, `category`, `mode`, `isFeatured`, `minMatch`, `search`), sorting (`newest`, `oldest`, `deadline`, `match`, `featured`), and pagination (`page`, `limit`).
  - Featured listings (`/featured`) and feature toggle (`PATCH /:id/feature`).
  - Analytics overview (`/overview` per type and `GET /api/v1/overview` combined).

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express 5
- **Database:** MongoDB & Mongoose 9
- **Auth:** `jsonwebtoken`, `cookie-parser`, Node `crypto`
- **Linting:** ESLint 10

## Project Structure

```text
backend/
├── server.js
├── package.json
├── .env.example
└── src/
    ├── app.js
    ├── config/
    │   ├── dbConfig.js
    │   └── envConfig.js
    ├── controller/
    │   ├── auth.controller.js
    │   └── listing.controller.js
    ├── middleware/
    │   ├── auth.middleware.js
    │   └── error.middleware.js
    ├── model/
    │   ├── listing.model.js
    │   └── user.model.js
    ├── routes/
    │   ├── auth.routes.js
    │   └── listing.routes.js
    └── utils/
        ├── apiError.js
        └── jwt.js
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/newszify
   JWT_ACCESS_SECRET=replace_with_64_char_random_hex_access_secret
   JWT_REFRESH_SECRET=replace_with_64_char_random_hex_refresh_secret
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   CLIENT_ORIGIN=http://localhost:5173,http://localhost:5174
   ```

3. **Run the server**

   ```bash
   # Development (with nodemon)
   npm run dev

   # Production
   npm start
   ```

4. **Lint**

   ```bash
   npm run lint
   ```

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Auth (`/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Log in and issue access + refresh tokens |
| `POST` | `/auth/refresh` | Cookie/Body | Rotate refresh token and issue new access token |
| `POST` | `/auth/logout` | Cookie/Body | Revoke current refresh session |
| `POST` | `/auth/logout-all` | Bearer | Revoke all active sessions |
| `GET` | `/auth/me` | Bearer | Get authenticated user profile |

### Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/overview` | Combined overview stats for opportunities and hackathons |

### Opportunities (`/opportunities`) & Hackathons (`/hackathons`)

Both resources share the same endpoints (replace `<resource>` with `opportunities` or `hackathons`):

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/<resource>` | List with filters, search, sort, and pagination |
| `GET` | `/<resource>/overview` | Overview stats (`total`, `active`, `featured`, `closingSoon`, etc.) |
| `GET` | `/<resource>/featured` | List featured items |
| `GET` | `/<resource>/:id` | Get a single item by ID |
| `POST` | `/<resource>` | Create a new item |
| `PUT` / `PATCH` | `/<resource>/:id` | Update an existing item |
| `PATCH` | `/<resource>/:id/feature` | Set or toggle `isFeatured` |
| `DELETE` | `/<resource>/:id` | Delete an item |
