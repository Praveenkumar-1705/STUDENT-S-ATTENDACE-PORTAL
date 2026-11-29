# Testing & Security Audit Report — Vignan's Students Portal

**Date:** 2026-11-29  
**Stack:** MongoDB Atlas (Mongoose 9) • Express 5 • React 19 + Vite 8 • Tailwind CSS v4  

---

## 1. Automated Test Execution Summary

| Suite | Tooling | Passed | Failed | Pending | Scope |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Backend Integration & Security | Vitest 5.1.2 + Supertest | 19 | 0 | 0 | Real Express app + live MongoDB Atlas (`vignans_students_portal`) |
| Frontend Component & Routing | Vitest + React Testing Library | 6 | 0 | 0 | LandingPage, LoginPage, ProtectedRoute, StudentMarksSection, UI primitives |
| Frontend Static Analysis | oxlint | 69 files (0 warnings, 0 errors) | 0 | 0 | All React components, hooks, services, and tests |
| Frontend Production Build | Vite 8.4.0 | Pass (1.22s) | 0 | 0 | Code-split bundles verified |
| Live Browser DevTools Audit | Chrome DevTools | — | — | 1 | Pending manual browser session (`DevToolsActivePort` not enabled on host) |

---

## 2. Detailed Test Case Results

### A. Authentication (`server/tests/portal.integration.test.mjs`)
- **Valid login (email, rollNumber, employeeId):** Passed (`200`), ignores spoofed `role` in request body.
- **Invalid login:** Passed (`401` on wrong password or unknown identifier).
- **Empty login fields:** Passed (`400` via `express-validator`).
- **Expired JWT:** Passed (`401` with expired token check).
- **Logout:** Passed (`200`, clears `token` and `csrfToken` cookies).
- **Inactive account:** Passed (`403` on both login and `/api/auth/me` with existing token).
- **Unauthorized access & public registration block:** Passed (`401` on `/api/students` and `/api/auth/register` without admin JWT).

### B. Student Permissions (`server/tests/portal.integration.test.mjs`)
- **View own profile:** Passed (`200` on `/api/students/:ownId` and `/api/students/dashboard`).
- **View own attendance:** Passed (`200` on `/api/attendance` and `/api/attendance/summary/me`).
- **View own marks:** Passed (`200` on `/api/marks`).
- **Attempt to access another student's records (IDOR):** Passed (`403` on `/api/students/:otherId` and `/api/attendance/summary/:otherId`; arbitrary `?studentId=` ignored on `/api/students/dashboard`).
- **Attempt to modify attendance or marks:** Passed (`403` on `PUT /api/attendance/:id` and `PUT /api/marks/:id`).

### C. Staff Permissions (`server/tests/portal.integration.test.mjs`)
- **View assigned classes:** Passed (`200` on `/api/staff/assignments`).
- **Mark attendance:** Passed (`201` bulk attendance creation).
- **Prevent duplicate attendance:** Passed (`409` on same student, subject, UTC date, session).
- **Enter examination marks:** Passed (`201` bulk marks creation).
- **Attempt to modify unassigned subjects/classes:** Passed (`403` on both unassigned subject and student outside assigned class).
- **Attempt to access admin endpoints:** Passed (`403` on `/api/admin/dashboard`).

### D. Admin Operations (`server/tests/portal.integration.test.mjs`)
- **Add student:** Passed (`201` transactional `User` + `Student`).
- **Update student:** Passed (`200` transactional update).
- **Add staff:** Passed (`201` transactional `User` + `Staff`).
- **Create subjects, departments, classes:** Passed (`201`).
- **Assign staff:** Passed (`201` on `/api/admin/assignments`).
- **Deactivate & reactivate accounts:** Passed (`200` on `PATCH /api/admin/users/:id/status`).

### E. Database & Integrity (`server/tests/portal.integration.test.mjs`)
- **ObjectId relationships & unique indexes:** Passed (`rollNumber`, `employeeId`, attendance uniqueness, marks uniqueness).
- **Attendance calculation policy:** Passed (`Approved Leave` and `Cancelled` excluded from `Total Eligible Classes`).
- **Marks validation:** Passed (`400` when `marksObtained > maxMarks`).
- **Transaction rollback:** Passed (`createStudentWithUser` failure on duplicate `rollNumber` rolls back `User` document).

### F. Frontend Integration (`client/src/tests/portal.test.jsx`)
- **LandingPage branding, CTAs & health status:** Passed.
- **LoginPage credential submission without `role` & backend role redirect:** Passed.
- **LoginPage API error display:** Passed.
- **ProtectedRoute unauthenticated & unauthorized role redirects:** Passed.
- **StudentMarksSection data rendering & empty state:** Passed.
- **Table, Pagination, AlertBanner & ConfirmModal interactions:** Passed.

---

## 3. Security Audit Checklist

| Control | Implementation Status | Notes |
| :--- | :---: | :--- |
| Authentication middleware (`protect`) | Verified | Validates JWT, active account status, and `passwordChangedAt` timestamp. |
| Role-based authorization (`authorize`) | Verified | Enforces `student`, `staff`, `admin` roles on every protected route. |
| IDOR protection | Verified | Student identity derived from `req.studentProfile._id`; staff scoped to `StaffAssignment` subjects & classes. |
| Input validation | Verified | `express-validator` schemas + `validateRequest` middleware + Mongoose schema validators. |
| Password hashing | Verified | `bcryptjs` salt cost `12`, `select: false`, sanitized before responses. |
| Rate limiting | Verified | Global `/api` `apiLimiter` + strict `loginLimiter` (`429`) on login & password reset endpoints. |
| CORS configuration | Verified | Restricted to `CLIENT_URL` with `credentials: true`. |
| Cookie security | Verified | `httpOnly: true`, `sameSite: 'strict'` in production (`'lax'` in dev), `secure: true` in production. |
| CSRF protection | Verified | Double-submit `csrfToken` cookie + `X-CSRF-Token` header verified via `crypto.timingSafeEqual`. |
| Environment secrets | Verified | `.env` excluded by `.gitignore`; zero secrets stored in `client/.env` or committed to Git. |
| Error message hygiene | Verified | Normalized error responses; stack traces suppressed outside `development`. |

---

## 4. Debugging Fixes Applied in Phase 10
1. Added `attendanceService.js` and `marksService.js` and centralized 401 session-expiry handling in `client/src/services/api.js` + `AuthContext.jsx`.
2. Removed temporary mock data (`mockPortalData.js` and static `SAMPLE_NOTICES`) so all portal views rely on real backend APIs and live institutional status.
3. Replaced deprecated Mongoose `new: true` option with `returnDocument: 'after'` in `crudFactory.js`, `adminController.js`, and `attendanceController.js`, eliminating Mongoose deprecation warnings.

---

## 5. Pending Items
- **Visual Browser Responsiveness Inspection (`375px`, `768px`, `1280px`)**: Responsive Tailwind breakpoints (`sm:`, `md:`, `lg:`, `xl:`), collapsible sidebars, and scrollable tables are implemented across all views; live Chrome DevTools inspection remains **Pending** until Chrome remote debugging is enabled on the host (`chrome://inspect/#remote-debugging`).
