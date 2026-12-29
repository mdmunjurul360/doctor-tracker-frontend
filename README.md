# Doctor Tracker — Frontend

A secure admin portal for managing doctors and their patients, built with **Next.js (App Router) + TypeScript + Tailwind CSS**. This repository contains only the frontend; it talks over REST to the separate backend in [doctor-tracker-backend](https://github.com/mdmunjurul360/doctor-tracker-backend) (Node.js/Express + MongoDB).

## Features

- JWT-protected admin login; all pages require authentication and a 401 response returns the user to login
- Visual dashboard: total doctors/patients, patients per doctor, condition and specialization breakdowns, 30-day patient trend, recent patients
- Doctor management: create, edit, delete, search, specialization/hospital/date filters, pagination, and each doctor's patient list with add/delete
- Dedicated patients page: search, condition/gender/doctor/date filters, pagination, edit and delete
- Responsive layout with reusable components (`components/`) and a typed API client (`lib/api.ts`); charts are hand-built SVG, so no chart library is needed

## Demo credentials

| Field | Value |
| --- | --- |
| Email | `admin@doctortracker.local` |
| Password | `Admin@123` |

## Setup (local)

Prerequisites: Node.js 18+ and npm. Start the backend first (see the backend repository), then:

```bash
npm install
npm run dev        # http://localhost:3000
```

The API URL defaults to `http://localhost:5000/api`. To change it, copy `.env.example` to `.env.local` and set:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Production build: `npm run build`, then `npm start`.

## Deployment (Vercel)

Import this repository into Vercel (root directory: repository root) and set the environment variable:

```bash
NEXT_PUBLIC_API_URL=https://<your-backend>.onrender.com/api
```

Then add the deployed Vercel URL to the backend's `CLIENT_URL` environment variable on Render and redeploy the backend so CORS allows this frontend.

## System architecture

```text
Browser ──► Next.js frontend (this repo)
              │  fetch + JWT in Authorization header
              ▼
            Express REST API (doctor-tracker-backend repo)
              │  Mongoose models + indexes + aggregation
              ▼
            MongoDB (Atlas in production)
```

Pages live in `app/` (`/login`, `/dashboard`, `/doctors`, `/patients`); shared UI, forms and charts are in `components/`; the typed API client and shared types are in `lib/`. The frontend never touches the database directly.

## Technical decisions

### 1. Server-side search, filtering and pagination

List pages send `search`, filter, date-range and pagination parameters to the API and render only the returned page, instead of loading whole collections into the browser. This keeps the UI fast as data grows and lets MongoDB indexes and aggregation pipelines do the heavy work on the backend.

### 2. Separate Next.js client + standalone Express API with JWT auth

Keeping the frontend and backend as separate services lets each deploy and scale independently (Vercel + Render), keeps authorization in one place on the API, and makes the API reusable by a future mobile app. The trade-off is client-side token storage, mitigated by server-side verification on every request and automatic logout on 401.

## Troubleshooting

- **Login fails or pages stay empty:** make sure the backend is running first and that `NEXT_PUBLIC_API_URL` points to its `/api` base (for example `http://localhost:5000/api` locally) — a missing `/api` suffix is the most common setup mistake.
- **Browser console shows a CORS error:** add this frontend's exact origin (no trailing slash) to the backend's `CLIENT_URL` variable and redeploy/restart the backend so the new value takes effect.
- **You are sent back to `/login` immediately:** the stored JWT has expired or the backend rejected it (401). Log in again; if it repeats, check that the backend's JWT secret has not changed between restarts.
- **Environment variable changed but nothing happened on Vercel:** `NEXT_PUBLIC_*` values are baked in at build time, so redeploy the frontend after editing them in Vercel project settings.
- **First request after idle is very slow:** free-tier backends (such as Render) sleep when idle and need a cold start; wait for the backend health check to respond, then retry.
