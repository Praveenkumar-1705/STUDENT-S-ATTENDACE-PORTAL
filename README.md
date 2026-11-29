# VIGNAN'S STUDENTS PORTAL

Full-stack MERN academic, attendance, and examination management portal with role-based workspaces for **Students**, **Staff**, and **Administrators**.

## Architecture & Tech Stack

- **Frontend (`client/`)**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios (cookie + CSRF interceptor), Recharts, Lucide Icons
- **Backend (`server/`)**: Node.js, Express 5 (MVC), Mongoose 9, JWT (`HttpOnly` cookies), Double-Submit CSRF protection, `bcryptjs`, `helmet`, `express-rate-limit`, `express-validator`
- **Database**: MongoDB Atlas (`vignans_students_portal` — 9 collections with unique indexes and ACID transactions)

## Implemented Phases

- **Phase 1**: MERN stack setup, Express `/api/health`, MongoDB Atlas connectivity, `.env` & `.gitignore`.
- **Phase 2**: University-themed UI (`Oxford Navy #0F1E36` & `Champagne Gold #C5A059`), reusable UI library, Landing Page, Login Page, and `DashboardLayout`.
- **Phase 3**: 9 Mongoose models (`Users`, `Students`, `Staff`, `Departments`, `Subjects`, `Classes`, `Attendance`, `Marks`, `StaffAssignments`), validation, indexes, and transactions.
- **Phase 4**: RESTful MVC API (`/api/auth`, `/api/students`, `/api/staff`, `/api/admin`, `/api/subjects`, `/api/departments`, `/api/classes`, `/api/attendance`, `/api/marks`).
- **Phase 5**: JWT `HttpOnly` cookie auth, double-submit CSRF, login rate limiting, single-use password reset tokens, and strict RBAC/ownership checks.
- **Phase 6**: Complete Admin Dashboard & College Management System.
- **Phase 7**: Complete Staff Dashboard, Attendance Recording, Corrections, Marks Entry, and Reports.
- **Phase 8**: Complete Student Dashboard, Institutional Attendance Policy, Marks, Results, and Academic Analytics.
- **Phase 9 & Phase 10**: Full-stack service integration, 401 session handling, Vitest + Supertest (19 backend tests), Vitest + RTL (6 frontend tests), Postman collection, and `TESTING_REPORT.md`.
- **Phase 11**: Production deployment configuration for **Render** (`render.yaml`), **Vercel** (`client/vercel.json`), cross-origin `SameSite=None; Secure` cookies, in-memory CSRF token delivery, and multi-origin CORS.

---

## Local Development

1. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.
2. Fill in `MONGO_URI` and a strong `JWT_SECRET` in `server/.env`.
3. Install dependencies and run dev servers:
   ```powershell
   cd server && npm install && npm run dev
   cd client && npm install && npm run dev
   ```
4. Seed an initial Admin account locally:
   ```powershell
   cd server
   npm run seed:admin "Admin Name" "admin@vignan.ac.in" "StrongPass123!"
   ```
5. Run automated tests:
   ```powershell
   cd server && npm test
   cd client && npm test && npm run lint && npm run build
   ```

---

## Production Deployment Guide

### 1. MongoDB Atlas
1. Create a dedicated production database user (`readWrite` on `vignans_students_portal`) under **Database Access**.
2. Configure **Network Access** to allow Render's outbound IPs (or restricted VPC/CIDR allowlist).
3. Copy the SRV connection string (`MONGO_URI`).

### 2. Backend Deployment (Render)
1. Create a new **Web Service** on Render connected to `https://github.com/Praveenkumar-1705/STUDENT-S-ATTENDACE-PORTAL` (or import `render.yaml`).
2. Set **Root Directory**: `server` | **Build Command**: `npm install` | **Start Command**: `npm start`.
3. Set **Health Check Path**: `/api/health`.
4. Configure Environment Variables on Render:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGO_URI=<your-production-mongodb-atlas-uri>`
   - `MONGO_DB_NAME=vignans_students_portal`
   - `JWT_SECRET=<strong-64-char-random-secret>`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
   - `COOKIE_SAME_SITE=none`
   - `COOKIE_SECURE=true`

### 3. Frontend Deployment (Vercel)
1. Import the GitHub repository in Vercel with **Root Directory** set to `client` (Framework Preset: **Vite**).
2. Configure Environment Variable on Vercel:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
3. `client/vercel.json` handles React Router SPA rewrites and security headers automatically.
4. Update `CLIENT_URL` on Render to match your exact live Vercel URL, then verify `/api/health`, login, logout, attendance, marks, and role permissions in the live browser.
