# Newszify

Full-stack platform for discovering **opportunities/jobs** and **hackathons**, consisting of three applications in one repository:

- **`frontend/`** — Public web application (React 19, Vite, Tailwind CSS v4, Three.js, GSAP) with JWT authentication, featured sections, search/filters, and listing detail views.
- **`admin/`** — Admin dashboard (React 19, Vite, Tailwind CSS v4) for managing opportunities, hackathons, featured status, and overview analytics without backend auth friction.
- **`backend/`** — REST API (Node.js ESM, Express 5, MongoDB / Mongoose 9) with JWT access/refresh token rotation and CRUD/overview/feature endpoints.

---

## Project Structure

```text
Newszify/
├── frontend/               # Public website (React + Vite + Tailwind v4)
│   ├── src/
│   │   ├── api/            # Auth & listings API clients with token refresh
│   │   ├── components/     # Landing sections, auth modal/menus, explore cards
│   │   ├── context/        # AuthContext state & session lifecycle
│   │   └── pages/          # Home, Explore, ListingDetail, Login, Register, About, Contact
│   ├── .env.example
│   └── package.json
├── admin/                  # Admin panel (React + Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/     # OverviewStats, FilterBar, ListingRow, ListingModal, DeleteModal
│   │   ├── pages/          # AdminDashboard
│   │   └── services/       # API bindings for overview, CRUD, and feature toggles
│   ├── .env.example
│   └── package.json
└── backend/                # Express 5 + Mongoose 9 REST API
    ├── server.js
    ├── src/
    │   ├── app.js
    │   ├── config/         # Environment validation & MongoDB connection
    │   ├── controller/     # Auth & listing (opportunities/hackathons) controllers
    │   ├── middleware/     # JWT protect/authorize & centralized error handler
    │   ├── model/          # User & Listing Mongoose schemas
    │   ├── routes/         # /api/v1/auth, /opportunities, /hackathons, /overview
    │   └── utils/          # ApiError, asyncHandler, JWT & crypto helpers
    ├── .env.example
    └── package.json
```

---

## Tech Stack

| App | Stack |
| :--- | :--- |
| **Website (`frontend`)** | React 19, Vite 8, Tailwind CSS v4, React Router 7, Three.js (`@react-three/fiber`, `@react-three/drei`), GSAP, Lenis, Lucide React |
| **Admin (`admin`)** | React 19, Vite 8, Tailwind CSS v4, React Router 7, React Icons |
| **Backend (`backend`)** | Node.js (ESM), Express 5, MongoDB, Mongoose 9, `jsonwebtoken`, `cookie-parser`, `dotenv`, Node `crypto` (`scrypt`) |

---

## Getting Started

### 1. Backend Setup (`backend/`)

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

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

Start the backend server:

```bash
npm run dev
```

### 2. Website Setup (`frontend/`)

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start the website dev server:

```bash
npm run dev
```

### 3. Admin Panel Setup (`admin/`)

```bash
cd admin
npm install
```

Ensure `admin/.env` points to the backend (see `admin/.env.example`):

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start the admin dev server:

```bash
npm run dev
```

---

## Available Scripts

Run inside each directory (`backend/`, `frontend/`, or `admin/`):

| Directory | Commands |
| :--- | :--- |
| `backend/` | `npm run dev` · `npm start` · `npm run lint` · `npm run lint:fix` |
| `frontend/` | `npm run dev` · `npm run build` · `npm run preview` · `npm run lint` |
| `admin/` | `npm run dev` · `npm run build` · `npm run preview` · `npm run lint` |

---

## API Overview

Base URL: `http://localhost:5000/api/v1`

### Authentication (`/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new user and issue access + refresh tokens |
| `POST` | `/auth/login` | Public | Authenticate user (locks for 15m after 5 failed attempts) |
| `POST` | `/auth/refresh` | Cookie / Body | Rotate refresh token (with reuse detection) |
| `POST` | `/auth/logout` | Cookie / Body | Revoke current refresh session |
| `POST` | `/auth/logout-all` | Bearer | Revoke all active user sessions |
| `GET` | `/auth/me` | Bearer | Get authenticated user profile |

### Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/overview` | Combined dashboard metrics for opportunities and hackathons |

### Opportunities (`/opportunities`) & Hackathons (`/hackathons`)

Both resources expose the same endpoints (use `opportunities` or `hackathons` as `<resource>`):

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/<resource>` | List items with `status`, `category`, `mode`, `isFeatured`, `minMatch`, `search`, `sort`, `page`, `limit` |
| `GET` | `/<resource>/overview` | Overview stats (`total`, `active`, `closed`, `draft`, `upcoming`, `featured`, `closingSoon`, `avgMatchScore`) |
| `GET` | `/<resource>/featured` | List featured items |
| `GET` | `/<resource>/:id` | Fetch a single item by ID |
| `POST` | `/<resource>` | Create a new listing |
| `PUT` / `PATCH` | `/<resource>/:id` | Update listing fields |
| `PATCH` | `/<resource>/:id/feature` | Set or toggle `isFeatured` |
| `DELETE` | `/<resource>/:id` | Delete a listing |
