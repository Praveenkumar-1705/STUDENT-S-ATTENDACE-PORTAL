# STUDENT-S-ATTENDACE-PORTAL

Vignan's Students Portal — Full-stack MERN academic & attendance management portal.

## Project Structure

- `client/` — React.js + Vite + Tailwind CSS v4 frontend (ES Modules)
- `server/` — Node.js + Express.js + Mongoose backend (CommonJS)

## Completed Phases

- **Phase 1**: MERN stack workspace setup, Express API with security middleware, `/api/health` endpoint, MongoDB Atlas connectivity, and `.env` / `.gitignore` configuration.
- **Phase 2**: University-themed responsive UI (`Oxford Navy` & `Champagne Gold`), reusable UI component library (`Button`, `Input`, `Card`, `Badge`, `Table`, `Modal`), Landing Page, multi-role Login Page, `DashboardLayout`, and Student/Staff/Admin dashboard placeholders.
- **Phase 3**: Complete MongoDB Atlas database (`vignans_students_portal`) with 9 Mongoose models (`Users`, `Students`, `Staff`, `Departments`, `Subjects`, `Classes`, `Attendance`, `Marks`, `StaffAssignments`), unique & compound indexes, schema validation, and multi-document ACID transaction services.
- **Phase 4**: Scalable Express.js MVC REST API (`/api/auth`, `/api/students`, `/api/staff`, `/api/admin`, `/api/subjects`, `/api/departments`, `/api/classes`, `/api/attendance`, `/api/marks`) with JWT + RBAC authentication, `express-validator` validation, pagination & filtering, centralized error handling, and MongoDB aggregation dashboard analytics.
- **Phase 5**: Security-critical JWT & RBAC authentication: college email / rollNumber / employeeId login, bcrypt password hashing (cost 12), secure HTTP-only cookies + double-submit CSRF protection, login brute-force rate limiting, inactive account checks, single-use expiring password reset tokens, strict backend resource/assignment ownership verification, and frontend `AuthContext` + `ProtectedRoute` integration.
- **Phase 6**: Complete Admin Dashboard and College Management System with 11-item Oxford Navy sidebar, live MongoDB KPIs & department attendance analytics, and full CRUD/search/filtering/pagination/modals/confirmations across Student, Staff, Department, Subject, Class, Staff Assignment, Attendance Reports, Academic Reports, and Settings modules.
- **Phase 7**: Complete Staff Dashboard, Attendance Management, and Marks Management modules with 10-item sidebar, today's attendance & completion status, cascading class/subject/session attendance marking (with Mark All Present and duplicate protection), authorized attendance corrections, calculated Daily/Subject/Class/Student attendance reports, marks entry/history, and assigned student inspection.
- **Phase 8**: Complete Student Dashboard & Academic Portal with 9-item sidebar, authenticated-identity-only MongoDB retrieval, institutional attendance formula `(Present + Late) / Total Eligible Classes * 100` (excluding `Approved Leave` and `Cancelled` sessions), subject-wise progress bars and charts, internal marks & examination results, and academic performance analytics.
- **Phase 9 & Phase 10**: Full-stack API service integration (`authService`, `studentService`, `staffService`, `adminService`, `attendanceService`, `marksService`) with 401 session-expiry handling, Vitest + Supertest backend integration/security suite (19 tests), Vitest + React Testing Library frontend suite (6 tests), Postman collection, and `TESTING_REPORT.md`.

## Local Setup

1. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill in your `MONGODB_URI` and `JWT_SECRET`.
2. Install dependencies in `server/` and `client/` with `npm install`.
3. Run `npm run dev` inside `server/` and `client/`.
