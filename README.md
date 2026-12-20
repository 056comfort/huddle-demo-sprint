# Huddle

> A team chat app: sign up, join a workspace and channel, and message your team.

[![CI](https://github.com/056comfort/huddle-demo-sprint/actions/workflows/ci.yml/badge.svg)](https://github.com/056comfort/huddle-demo-sprint/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Node](https://img.shields.io/badge/Node-Express%205-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-API-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)

**Live demo:** https://huddle-web-teva.onrender.com
*(Hosted on a free tier. The first request after a period of inactivity can take up to a minute while the server wakes up.)*

---

## Table of contents

1. [Overview](#overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Getting started](#getting-started)
7. [Environment variables](#environment-variables)
8. [API reference](#api-reference)
9. [Testing and CI](#testing-and-ci)
10. [Deployment](#deployment)
11. [Security notes](#security-notes)
12. [Known limitations and roadmap](#known-limitations-and-roadmap)
13. [Contributing](#contributing)

---

## Overview

Huddle was built in a one-week Agile sprint. The sprint goal was a working core flow:

> A user can **register**, **log in**, **join a channel**, and **send and see messages**.

The project is a React single-page app talking to a Node/Express REST API backed by PostgreSQL.

## Features

- Email and password sign-up and login with hashed passwords (bcrypt) and JWT sessions
- Sign in with Google (ID-token flow)
- Optional email verification (can be switched off with one environment variable)
- Workspaces: create, list and join
- Channels: create, list and join, with member lists
- Channel messaging, with the sender's name and the workspace name shown in the sidebar
- Direct-message endpoints (see [limitations](#known-limitations-and-roadmap))
- Forgot-password and reset-password endpoints
- Automated tests and a CI pipeline that runs against a throwaway Postgres database

## Architecture

### System overview

```mermaid
flowchart LR
  subgraph Browser["User's browser"]
    UI["React + Vite SPA"]
  end

  subgraph Render["Render (hosting)"]
    WEB["huddle-web<br/>Static site"]
    API["huddle-api<br/>Express 5 + TypeScript"]
  end

  subgraph Supabase["Supabase"]
    PG[("PostgreSQL<br/>session pooler")]
  end

  subgraph External["External services"]
    GOOGLE["Google Identity"]
    RESEND["Resend<br/>transactional email"]
  end

  WEB -- "delivers JS bundle" --> UI
  UI -- "REST + JWT (Bearer)" --> API
  UI -. "Socket.IO" .-> API
  UI -- "Sign in with Google" --> GOOGLE
  API -- "verify ID token" --> GOOGLE
  API -- "Prisma + pg adapter" --> PG
  API -- "verification and reset emails" --> RESEND
```

### Backend layers

```mermaid
flowchart TB
  ROUTES["Routes<br/>/api/auth, /workspaces, /api/channels, /api/dms, /api/health"]
  MW["Middleware<br/>CORS, JWT authentication"]
  CTRL["Controllers<br/>request validation and business logic"]
  SVC["Services<br/>email via Resend"]
  PRISMA["Prisma Client<br/>@prisma/adapter-pg"]
  DB[("PostgreSQL")]

  ROUTES --> MW --> CTRL
  CTRL --> SVC
  CTRL --> PRISMA --> DB
```

### Authentication flows

```mermaid
sequenceDiagram
  actor U as User
  participant W as huddle-web
  participant A as huddle-api
  participant G as Google
  participant DB as PostgreSQL

  alt Email and password
    U->>W: Enter email and password
    W->>A: POST /api/auth/login
    A->>DB: Find user and compare bcrypt hash
    A-->>W: JWT (valid 7 days)
  else Google sign-in
    U->>G: Choose a Google account
    G-->>W: ID token (credential)
    W->>A: POST /api/auth/google
    A->>G: Verify ID token
    A->>DB: Find or create user (marked verified)
    A-->>W: JWT (valid 7 days)
  end

  W->>W: Store token in localStorage
  W->>A: GET /api/channels (Authorization: Bearer token)
  A-->>W: Channels the user can see
```

### Delivery pipeline

```mermaid
flowchart LR
  DEV["Developer"] -- "push or pull request" --> GH["GitHub"]
  GH --> CI["GitHub Actions"]
  CI --> FE["Frontend job<br/>lint, build, tests"]
  CI --> BE["Backend job<br/>Postgres 16 service, prisma db push,<br/>tsc, build, jest"]
  GH -. "manual deploy" .-> RWEB["Render: huddle-web"]
  GH -. "manual deploy" .-> RAPI["Render: huddle-api"]
```

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, `@react-oauth/google` |
| Backend | Node.js, Express 5, TypeScript, Socket.IO |
| Database | PostgreSQL (Supabase), Prisma 7 with `@prisma/adapter-pg` |
| Auth | JWT, bcryptjs, Google Identity Services |
| Email | Resend |
| Testing | Jest, ts-jest, supertest |
| CI | GitHub Actions |
| Hosting | Render (static site and web service) |

## Project structure

```text
huddle-demo-sprint/
├── .github/workflows/ci.yml     # CI: frontend and backend jobs
├── backend/
│   ├── prisma/                  # Prisma schema
│   └── src/
│       ├── config/              # Prisma client setup
│       ├── controllers/         # auth, workspaces, channels, DMs, ...
│       ├── middleware/          # JWT auth
│       ├── routes/              # Route definitions
│       ├── services/            # Email service (Resend)
│       └── __tests__/           # Jest and supertest tests
└── frontend/
    └── src/
        ├── api/                 # apiConfig: endpoints and apiFetch helper
        ├── components/          # HuddleLogo, GoogleSignInButton, channels/, messaging/
        └── pages/               # Login, Register, VerifyEmail, CreateWorkspace, ...
```

## Getting started

### Prerequisites

- Node.js 20 or newer (CI uses Node 24)
- npm
- A PostgreSQL database (a free Supabase project works)

### 1. Clone

```bash
git clone https://github.com/056comfort/huddle-demo-sprint.git
cd huddle-demo-sprint
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # if there is no example file, create .env (see below)
npx prisma generate
npx prisma db push          # creates the tables in your database
npm run dev                 # API on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
# create frontend/.env (see below)
npm run dev                 # app on http://localhost:5173
```

Open http://localhost:5173, register an account and log in.

> **Tip:** for local development, set `REQUIRE_EMAIL_VERIFICATION=false` in `backend/.env` so you do not need a working email provider.

## Environment variables

Never commit `.env` files. Both are listed in `.gitignore`.

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (Supabase session pooler) |
| `DIRECT_URL` | Yes | Direct or session connection string used by Prisma tooling |
| `JWT_SECRET` | Yes | Long random string used to sign tokens |
| `FRONTEND_URL` | Yes | Public URL of the frontend, no trailing slash (used in email links) |
| `PORT` | No | API port (default `5000`) |
| `REQUIRE_EMAIL_VERIFICATION` | No | Set to `false` to create accounts already verified and send no email |
| `RESEND_API_KEY` | If verification is on | API key from Resend |
| `EMAIL_FROM` | If verification is on | Sender address, for example `Huddle <onboarding@resend.dev>` |
| `GOOGLE_CLIENT_ID` | For Google sign-in | OAuth web client ID (public value) |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Base URL of the API, no trailing slash |
| `VITE_GOOGLE_CLIENT_ID` | For Google sign-in | The same OAuth web client ID |

`VITE_` values are baked into the bundle at build time. After changing one, rebuild or redeploy the frontend.

## API reference

All routes that need a user expect the header `Authorization: Bearer <token>`.

### Auth (`/api/auth`, also mounted at `/auth`)

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/register` | Create an account |
| `POST` | `/login` | Log in with email and password, returns a JWT |
| `POST` | `/google` | Log in or sign up with a Google ID token (`{ credential }`) |
| `GET` | `/me` | Current user |
| `GET` | `/verify-email?token=` | Verify an email address |
| `POST` | `/forgot-password` | Send a password-reset email |
| `POST` | `/reset-password` | Set a new password |

### Other resources

| Path | Description |
| --- | --- |
| `/workspaces` | Create, list, join, members and invites |
| `/api/channels` | List channels (with members and counts), create, join, messages |
| `/api/dms` | Direct messages |
| `/api/health` | Health check, returns `{ "message": "Huddle API is running" }` |

### Example

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"your-password"}'
```

## Testing and CI

```bash
cd backend && npm test      # Jest + supertest
cd frontend && npm run lint && npm run build
```

- The backend tests create and delete a test user, so run them against a **development or test database**, never one holding real data.
- The Resend email service is mocked in the auth tests, so no emails are sent.
- GitHub Actions runs two jobs on every push and pull request:
  - **Frontend:** install, lint, build, test.
  - **Backend:** starts a temporary Postgres 16 service, runs `prisma db push`, type-checks with `tsc --noEmit`, builds, and runs the tests. CI never touches the real database.

## Deployment

The app is deployed on [Render](https://render.com) as two services. Deploys are **manual** (Manual Deploy, then Deploy latest commit).

### Backend: Web Service

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Build command | `npm install --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Environment | All backend variables above, with `NODE_ENV=production` |

### Frontend: Static Site

| Setting | Value |
| --- | --- |
| Root directory | `frontend` |
| Build command | `npm install && npm run build` |
| Publish directory | `dist` |
| Environment | `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID` |
| Redirects and rewrites | `/*` rewrite to `/index.html` (needed for client-side routing) |

### Google sign-in setup

1. In Google Cloud, open **Google Auth Platform** and create a **Web application** OAuth client.
2. Add **Authorised JavaScript origins**: `http://localhost:5173` and your production frontend URL (no trailing slash).
3. While the app is in **Testing** mode, only the Gmail addresses listed under **Audience, Test users** (up to 100) can sign in with Google. Email and password sign-up stays open to everyone.

## Security notes

- Keep every secret (database password, `JWT_SECRET`, API keys) in environment variables, never in the repository.
- Rotate secrets immediately if they might have been exposed.
- Review pull requests carefully, especially changes to `package.json` scripts, build configuration (`vite.config.js`) and any new files that execute code. Do not run scripts you do not recognise.
- Protect `main` with required pull requests and reviews, and block force pushes.
- With `REQUIRE_EMAIL_VERIFICATION=false`, email addresses are not proven to belong to the person who typed them. Turn verification on for a real production launch.

## Known limitations and roadmap

- **Email delivery:** the free Resend tier only delivers to the account owner's address. Verification and password-reset emails will not reach other users until a sending domain is verified.
- **Password reset:** the API endpoints exist, but the frontend `/reset-password` page is not built yet.
- **Direct messages:** the DM endpoints and the frontend calls use different paths and need aligning.
- **Real-time updates:** Socket.IO is set up on the server, but the chat page currently refreshes messages by polling (about every 10 seconds).
- **Login redirect:** the workspace prompt can appear for users who already belong to one.
- **Dependencies:** run `npm audit` and update packages on a separate branch (avoid `--force`).
- **Hosting:** the free tier sleeps when idle, so the first request is slow.

## Contributing

1. Create a branch from `main` (for example `feature/my-change`). Never push directly to `main`.
2. Make your change and run the checks:
   ```bash
   cd backend && npm test
   cd ../frontend && npm run lint && npm run build
   ```
3. Open a pull request and wait for CI to pass.
4. Ask a teammate to review before merging.
