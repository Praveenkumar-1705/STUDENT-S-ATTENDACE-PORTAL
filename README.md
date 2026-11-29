# STUDENT-S-ATTENDACE-PORTAL

Vignan's Students Portal — Full-stack MERN academic & attendance management portal.

## Project Structure

- `client/` — React.js + Vite + Tailwind CSS v4 frontend (ES Modules)
- `server/` — Node.js + Express.js + Mongoose backend (CommonJS)

## Completed Phases

- **Phase 1**: MERN stack workspace setup, Express API with security middleware, `/api/health` endpoint, MongoDB Atlas connectivity, and `.env` / `.gitignore` configuration.
- **Phase 2**: University-themed responsive UI (`Oxford Navy` & `Champagne Gold`), reusable UI component library (`Button`, `Input`, `Card`, `Badge`, `Table`, `Modal`), Landing Page, multi-role Login Page, `DashboardLayout`, and Student/Staff/Admin dashboard placeholders.

## Local Setup

1. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill in your `MONGODB_URI` and `JWT_SECRET`.
2. Install dependencies in `server/` and `client/` with `npm install`.
3. Run `npm run dev` inside `server/` and `client/`.
