# VIGNAN'S STUDENTS PORTAL

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) academic, attendance, and examination management platform designed for university governance, featuring role-based portals for **Students**, **Faculty Staff**, and **Administrators**.

---

## 1. Project Introduction

**Vignan's Students Portal** digitizes and centralizes campus attendance tracking, internal/semester examination marks, and academic administration. Designed around a formal university aesthetic (**Oxford Navy `#0F1E36`**, **Champagne Gold `#C5A059`**, **Alabaster `#F8FAFC`**), the platform replaces manual attendance registers and fragmented spreadsheets with a unified, audit-ready system backed by MongoDB Atlas.

## 2. Project Objectives

- Provide **Students** with transparent, real-time visibility into subject-wise attendance, institutional eligibility (`>= 75%`), internal marks, examination results, and academic trends.
- Empower **Faculty Staff** with a fast class-roster attendance marking workflow, duplicate prevention, authorized corrections, marks entry, and calculated attendance reports.
- Equip **Administrators** with centralized management over students, staff, departments, subjects, classes, staff allotments, and campus-wide analytics.
- Enforce strict backend **JWT + HTTP-only cookie authentication**, **double-submit CSRF protection**, **rate limiting**, and **Role-Based Access Control (RBAC)** with ownership verification.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express 5 (MVC Architecture), `express-validator`, `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `bcryptjs`, `jsonwebtoken` |
| **Database** | MongoDB Atlas, Mongoose 9 (Schemas, Compound Unique Indexes, Aggregation Pipelines, ACID Transactions) |
| **Testing & QA** | Vitest, Supertest, React Testing Library, `jsdom`, `oxlint`, Postman Collection |
| **Deployment** | Vercel (Frontend SPA), Render (Backend Web Service), MongoDB Atlas (Managed Cloud Database) |

---

## 4. Key Features

### Student Portal
- Academic identity overview (Name, Roll Number, Department, Year, Semester, Overall Attendance, Total Subjects, Classes Attended, Latest Exam Score).
- Institutional attendance calculation: $\text{Attendance \%} = \frac{\text{Present} + \text{Late}}{\text{Total Eligible Classes}} \times 100$ (with `Approved Leave` and `Cancelled` sessions excluded from `Total Eligible Classes`).
- Subject-wise attendance table with progress bars, comparative bar charts, and chronological attendance history.
- Internal Marks (`Mid-1`, `Mid-2`, `Assignment`, `Lab Internal`, `Quiz`), Examination Results (`Semester End`), and Academic Performance charts.
- CSV report exports and safe profile display-name & password management.

### Staff Portal
- Dashboard displaying assigned subjects, assigned classes, total students, today's attendance rate, and per-section completion status.
- Cascading attendance marking workflow (Academic Year -> Semester -> Department -> Class -> Subject -> Date -> Session) with **Mark All Present**, `Present`/`Absent`/`Late`/`Approved Leave`/`Cancelled` toggles, and duplicate submission prevention.
- Attendance History with authorized correction modal and calculated **Daily**, **Subject-wise**, **Class-wise**, and **Student-wise** attendance reports + CSV export.
- Examination Marks Entry (`0 <= marksObtained <= maxMarks`), Marks History updates, and assigned class student inspection.

### Admin Portal
- Live MongoDB KPI cards (**Total Students**, **Total Staff**, **Total Departments**, **Total Subjects**, **Average Attendance**) and department attendance bar chart.
- Full CRUD, search, filtering, pagination, confirmation modals, and account activation/deactivation for **Students**, **Staff**, **Departments**, **Subjects**, **Classes**, and **Staff Assignments**.
- Campus-wide **Attendance Reports** and **Academic Reports** (with search, result filtering, and CSV export) plus **Portal User Settings**.

---

## 5. Architecture Diagram

```mermaid
flowchart LR
    User["Browser (Student / Staff / Admin)"] -->|"HTTPS + HttpOnly Cookie + X-CSRF-Token"| Vercel["Vercel (React 19 + Vite SPA)"]
    Vercel -->|"Axios REST API (/api/*)"| Render["Render (Express 5 MVC API)"]
    Render -->|"Middleware: Helmet, CORS, Rate Limit, CSRF, Protect, Authorize"| Controllers["MVC Controllers & Services"]
    Controllers -->|"Mongoose 9 + ACID Transactions"| Atlas["MongoDB Atlas (vignans_students_portal)"]
```

---

## 6. Database Schema (`vignans_students_portal`)

| Collection | Key Fields | Relationships (`ObjectId`) | Unique Indexes |
| :--- | :--- | :--- | :--- |
| `users` | `name`, `email`, `password` (bcrypt), `role`, `isActive`, `passwordChangedAt`, `passwordResetTokenHash` | — | `email` |
| `departments` | `name`, `code`, `description`, `isActive` | `hod -> Staff` | `name`, `code` |
| `classes` | `year`, `semester`, `section`, `batch`, `academicYear`, `isActive` | `department -> Department`, `classAdvisor -> Staff` | `(department, year, semester, section, batch)` |
| `students` | `rollNumber`, `year`, `section`, `semester`, `batch` | `user -> User`, `department -> Department`, `class -> Class` | `user`, `rollNumber` |
| `staff` | `employeeId`, `designation` | `user -> User`, `department -> Department` | `user`, `employeeId` |
| `subjects` | `subjectName`, `subjectCode`, `semester`, `credits`, `isActive` | `department -> Department` | `subjectCode` |
| `staffassignments` | `academicYear`, `isActive` | `staff -> Staff`, `subject -> Subject`, `class -> Class` | `(staff, subject, class, academicYear)` |
| `attendance` | `date` (UTC day normalized), `session`, `status`, `remarks` | `student -> Student`, `subject -> Subject`, `staff -> Staff`, `class -> Class` | `(student, subject, date, session)` |
| `marks` | `examinationType`, `marksObtained`, `maxMarks`, `remarks` | `student -> Student`, `subject -> Subject`, `enteredBy -> Staff` | `(student, subject, examinationType)` |

---

## 7. Folder Structure

```text
vignans-students-portal/
├── client/                         # React + Vite Frontend (ES Modules)
│   ├── public/favicon.svg          # Branded Oxford Navy & Gold emblem
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/               # ProtectedRoute
│   │   │   ├── common/             # BrandLogo
│   │   │   ├── layout/             # Navbar, Footer
│   │   │   └── ui/                 # Button, Input, Select, Card, Badge, Table, Modal, ConfirmModal, Pagination, AlertBanner, LoadingState, EmptyState
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── hooks/                  # useAsyncFetch
│   │   ├── layouts/                # DashboardLayout
│   │   ├── pages/                  # LandingPage, LoginPage, ResetPasswordPage, NotFoundPage, HomePage
│   │   │   └── dashboards/         # AdminDashboard, StaffDashboard, StudentDashboard + modular sections
│   │   ├── routes/                 # AppRoutes (lazy-loaded role workspaces)
│   │   ├── services/               # api, authService, studentService, staffService, adminService, attendanceService, marksService, healthService
│   │   ├── tests/                  # Vitest + React Testing Library suite
│   │   └── utils/                  # csvExport
│   ├── vercel.json                 # Vercel SPA rewrites & security headers
│   └── vite.config.js
├── server/                         # Node.js + Express Backend (CommonJS MVC)
│   ├── config/                     # env.js, db.js (Atlas SRV DNS & Mongoose connect)
│   ├── controllers/                # auth, admin, student, staff, department, subject, class, staffAssignment, attendance, marks, health
│   ├── middleware/                 # authMiddleware, csrfMiddleware, errorMiddleware, rateLimiter, validateMiddleware
│   ├── models/                     # All 9 Mongoose models + index sync
│   ├── routes/                     # 9 domain route groups + healthRoutes
│   ├── scripts/                    # seedAdmin.js, verifyDatabase.js, verifyApi.js, verifyAuthSecurity.js
│   ├── services/                   # authService, authorizationService, analyticsService, databaseService
│   ├── tests/                      # Vitest + Supertest integration & security suite
│   ├── utils/                      # AppError, asyncHandler, crudFactory, pagination, response, withTransaction
│   ├── validators/                 # express-validator rules
│   ├── app.js
│   └── server.js
├── postman/                        # Importable Postman collection
├── render.yaml                     # Render Web Service blueprint
├── TESTING_REPORT.md               # Automated test & security audit report
└── .gitignore
```

---

## 8. Installation & Local Setup

### Prerequisites
- Node.js `v20+` (tested on `v24.18.0`) and `npm`
- MongoDB Atlas cluster URI

### Steps
```bash
# 1. Clone repository
git clone https://github.com/Praveenkumar-1705/STUDENT-S-ATTENDACE-PORTAL.git
cd STUDENT-S-ATTENDACE-PORTAL

# 2. Install backend dependencies & configure server/.env
cd server
npm install
cp .env.example .env   # Fill MONGO_URI and JWT_SECRET

# 3. Install frontend dependencies & configure client/.env
cd ../client
npm install
cp .env.example .env   # Set VITE_API_URL=http://localhost:5000/api

# 4. Seed initial Administrator account (run inside server/)
cd ../server
npm run seed:admin "Portal Admin" "admin@vignan.ac.in" "StrongPass123!"

# 5. Start backend and frontend in separate terminals
npm run dev            # inside server/ -> http://localhost:5000
npm run dev            # inside client/ -> http://localhost:5173
```

---

## 9. Environment Variable Configuration

### Backend (`server/.env`)
| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `NODE_ENV` | Runtime environment (`development` \| `production`) | `development` |
| `PORT` | Express HTTP port | `5000` |
| `MONGO_URI` | MongoDB Atlas SRV connection string (`MONGODB_URI` also supported) | `mongodb+srv://...` |
| `MONGO_DB_NAME` | Target MongoDB database name | `vignans_students_portal` |
| `JWT_SECRET` | Secret key for signing JWTs | Strong 64-char hex string |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |
| `COOKIE_SAME_SITE` | Cookie `SameSite` policy (`lax` in dev, `none` in cross-origin prod) | `lax` / `none` |
| `COOKIE_SECURE` | Require HTTPS cookies (`true` in production) | `false` / `true` |
| `RATE_LIMIT_MAX` | Max API requests per window | `100` |
| `LOGIN_RATE_LIMIT_MAX` | Max failed login/reset attempts per window | `10` |

### Frontend (`client/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend REST API base URL (no secrets) | `http://localhost:5000/api` |

---

## 10. API Documentation

Import [Vignans_Students_Portal.postman_collection.json](postman/Vignans_Students_Portal.postman_collection.json) directly into Postman. All responses follow `{ success: true, message, data, meta? }` or `{ success: false, message, errors? }`.

| Prefix | Endpoints | Access |
| :--- | :--- | :--- |
| `/api/health` | `GET /` | Public |
| `/api/auth` | `GET /csrf-token`, `POST /login`, `POST /logout`, `POST /forgot-password`, `POST /reset-password/:token`, `GET /me`, `PATCH /me`, `PATCH /change-password`, `POST /register` (`admin` only) | Mixed |
| `/api/students` | `GET /dashboard`, `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | `student` (self), `staff` (read), `admin` (full) |
| `/api/staff` | `GET /dashboard`, `GET /reports`, `GET /assignments`, `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | `staff` (self/assigned), `admin` (full) |
| `/api/admin` | `GET /dashboard`, `GET /users`, `PATCH /users/:id/status`, `GET /assignments`, `POST /assignments`, `DELETE /assignments/:id` | `admin` only |
| `/api/departments` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | Authenticated read, `admin` write |
| `/api/subjects` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | Authenticated read, `admin` write |
| `/api/classes` | `GET /`, `GET /:id`, `GET /:id/students`, `POST /`, `PUT /:id`, `DELETE /:id`, `/assignments` | Authenticated read, `staff` (assigned roster), `admin` write |
| `/api/attendance` | `GET /`, `GET /summary/me`, `GET /summary/:studentId`, `POST /`, `PUT /:id`, `DELETE /:id` | `student` (self read), `staff` (assigned class+subject), `admin` |
| `/api/marks` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` | `student` (self read), `staff` (assigned class+subject), `admin` |

---

## 11. Authentication & Security Workflow

```mermaid
sequenceDiagram
    participant Client as React SPA (Vercel)
    participant API as Express API (Render)
    participant DB as MongoDB Atlas

    Client->>API: POST /api/auth/login { identifier, password }
    API->>DB: Lookup by email, rollNumber, or employeeId + verify bcrypt hash
    DB-->>API: Active User + Role Profile
    API-->>Client: Set-Cookie token (HttpOnly, SameSite=None, Secure) + Set-Cookie csrfToken + JSON { user, profile, csrfToken }
    Client->>API: POST /api/attendance + Cookie + Header X-CSRF-Token
    API->>API: Verify JWT + passwordChangedAt + active status + timing-safe CSRF + StaffAssignment
    API-->>Client: 201 Created
```

- **No role spoofing**: Login ignores any client-supplied `role`; role is strictly read from MongoDB.
- **No `localStorage` tokens**: Session JWTs reside exclusively in `HttpOnly` cookies.
- **Single-use password reset**: SHA-256 hashed 15-minute reset tokens clear on use and invalidate older JWTs via `passwordChangedAt`.

---

## 12. Production Deployment Instructions

1. **MongoDB Atlas**: Create a dedicated `readWrite` database user for `vignans_students_portal`, configure Network Access for Render, and copy the production `MONGO_URI`.
2. **Backend (Render)**: Import `render.yaml` (or create a Web Service with `Root Directory = server`, `Build = npm install`, `Start = npm start`, `Health Check = /api/health`). Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`.
3. **Frontend (Vercel)**: Import the GitHub repository with `Root Directory = client` (Vite preset) and set `VITE_API_URL=https://<your-render-service>.onrender.com/api`. Update `CLIENT_URL` on Render to match your live Vercel URL.
4. **Post-Deploy Verification**: Confirm `/api/health` returns `database.state: "connected"`, inspect `Set-Cookie` headers (`HttpOnly; Secure; SameSite=None`), and verify login, logout, attendance, marks, and RBAC routes across Student, Staff, and Admin accounts.

---

## 13. Testing & Screenshots Showcase

Automated verification suites (`server` Vitest + Supertest and `client` Vitest + React Testing Library) are documented in [TESTING_REPORT.md](TESTING_REPORT.md):

```bash
cd server && npm test
cd client && npm test && npm run lint && npm run build
```

### Portal Views Ready for Demonstration
| Screen | Route | Highlights |
| :--- | :--- | :--- |
| **University Landing Page** | `/` | Oxford Navy hero, Student/Staff Login CTAs, Features, About, Contact modal, live Atlas status badge |
| **Multi-Credential Login** | `/login` | Login by Email / Roll Number / Employee ID, Forgot Password modal, session-expiry alert |
| **Admin Dashboard** | `/dashboard/admin` | 5 institutional KPIs, department attendance chart, full CRUD, pagination, CSV report exports |
| **Staff Dashboard** | `/dashboard/staff` | Assigned classes/subjects, today's completion status, bulk attendance marking, marks entry, 4 report views |
| **Student Dashboard** | `/dashboard/student` | Attendance policy summary, subject progress bars, internal/exam marks, charts, CSV export, self profile |
