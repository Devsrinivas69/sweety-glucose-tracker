# Sweety — Blood Glucose Tracker

A full-stack glucose tracking app built for the Kenpath Junior Full Stack Developer assessment.

## Stack

- **Frontend:** React 18, Vite, Recharts, Lucide icons
- **Backend:** Node.js 20+, Express
- **Database:** PostgreSQL 16 (Docker Compose for local development; Neon for Vercel)
- **Authentication:** bcryptjs password hashing and JWT bearer tokens
- **Validation:** Zod request validation plus PostgreSQL constraints
- **Tests:** Node's built-in test runner

## Features

- Register and log in securely.
- Create, view, edit and delete personal glucose readings.
- Four daily slots: Morning (fasting), After breakfast, After lunch and After dinner.
- Enforces whole-number readings from 40–600 mg/dL, no future dates, one reading per slot per day and a maximum of four readings per day.
- Daily, month-to-date and previous-calendar-month summaries (highest, lowest, average to one decimal place and count).
- Daily report lists readings and their slots.
- Responsive dashboard with a monthly trend chart.
- All reading queries are scoped to the authenticated user.

## Project structure

```text
sweety-glucose-tracker/
├── api/                    # Vercel Node.js Function for /api/*
├── client/                 # React + Vite application
├── docs/                   # Deployment and demo guide
├── docker-compose.yml      # Local PostgreSQL service
├── scripts/                # Build and Playwright demo helpers
├── server/
│   ├── src/
│   │   ├── config/         # Environment and database setup
│   │   ├── middleware/     # Authentication and error handling
│   │   ├── routes/         # HTTP endpoints
│   │   ├── services/       # Reading and report business rules
│   │   └── utils/          # Validation and date helpers
│   ├── migrations/         # PostgreSQL schema
│   ├── scripts/            # Migration and demo-data seeding
│   └── tests/
└── .env.example
```

## Requirements

- Node.js 20+
- npm 10+
- PostgreSQL 14+

## Setup

1. Clone the repository and start the local PostgreSQL container: `docker compose up -d db` (or use an existing PostgreSQL 14+ / Neon database).
2. Copy `.env.example` to `server/.env`; the example URL matches the Compose database. Set `JWT_SECRET` to a strong random value.
3. Install dependencies from the repository root:
   ```bash
   npm install
   ```
4. Run the migration, seed data and tests:
   ```bash
   npm run db:migrate --workspace server
   npm run db:seed --workspace server
   npm test
   ```
5. Start both apps from the repository root:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173`. The API runs on `http://localhost:4000`.

The Vite development server proxies `/api` requests to the Express API. For Vercel, the React build and the Express API deploy in one project; see [`docs/vercel-deployment.md`](docs/vercel-deployment.md). For a separate frontend deployment, set `VITE_API_BASE_URL` to the deployed API URL.

## Demo account

After running the seed script or completing a Vercel deployment:

- Email: `demo@sweety.test`
- Password: `SweetyDemo123!`

The script creates or updates 4 synthetic readings on each of 5 dates in the previous calendar month and 4 recent past dates in the current month. For today it creates 3 readings and deliberately leaves the After dinner slot open for the assessment demo. Re-running the script safely updates the same demo user's sample rows and resets today's After dinner slot without deleting other users' data. The account is for assessment demonstrations only; do not reuse its password for a real account.

## Vercel + Neon deployment

The Vercel build command is `npm run vercel:build`. It checks that `DATABASE_URL` and a `JWT_SECRET` of at least 32 characters exist, applies the idempotent PostgreSQL schema migration, seeds the synthetic demo account and readings, then builds the React frontend. Connect Neon to both Production and Preview environments and set `JWT_SECRET` in both environments before deploying. The migration and seed scripts are also available for manual/local use as shown above.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/readings` | List own readings (`page`, `limit`, `from`, `to`) |
| POST | `/api/readings` | Create reading |
| PATCH | `/api/readings/:id` | Edit own reading |
| DELETE | `/api/readings/:id` | Delete own reading |
| GET | `/api/reports?date=YYYY-MM-DD` | Daily, month-to-date and previous-month reports |

Reading and report endpoints require `Authorization: Bearer <token>`.

## Environment variables

See `.env.example` for every server variable. Keep real secrets in Vercel Project Settings or local `server/.env`; never commit them. `VITE_API_BASE_URL` is optional and only needed when the frontend and API are deployed separately.

## Assessment assumptions and notes

- A reading's date is stored as a PostgreSQL `DATE`; its slot represents the required daily measurement category. The brief does not require a separate clock-time field.
- Dates are interpreted using India Standard Time (Asia/Kolkata) for the “cannot be in the future” rule.
- “Monthly” means the complete previous calendar month, while “Month-to-date” ends on the selected date.
- An average is rounded to one decimal place. Empty periods return a count of zero and null high/low/average values; the UI displays a friendly empty state.
- A PostgreSQL transaction and per-user/date advisory lock protect the four-per-day rule against concurrent inserts. A unique constraint independently protects one reading per slot per date.
- This is a tracking application for the assessment, not a medical device. It does not diagnose conditions or provide treatment advice.

## Recording the assessment demo

See [`docs/demo-walkthrough.md`](docs/demo-walkthrough.md) and [`docs/demo-narration.md`](docs/demo-narration.md) for the timed walkthrough and voiceover. The Playwright helper can capture the UI automatically; OBS Studio is recommended when recording microphone narration. Use only the synthetic demo account and never display environment secrets or real patient data.

## Improvements with more time

- Add refresh-token rotation and email verification.
- Add deployment automation and production monitoring.
- Add accessibility audits and broader end-to-end browser coverage.
- Add exportable PDF/CSV reports and configurable reminders.

## Deployment and demo recording

See [`docs/vercel-deployment.md`](docs/vercel-deployment.md) for the Vercel + Neon PostgreSQL setup and [`docs/windows-local-setup.md`](docs/windows-local-setup.md) for Windows 11 commands and the final push sequence. Vercel serves the React build and the Express API from a catch-all Node.js Function at `api/[...path].js`.

To record a 2–3 minute walkthrough with the synthetic demo account, install Python Playwright and Chromium, start the app (or set `BASE_URL` to the deployed URL), then run:

```bash
pip install playwright
playwright install chromium
python scripts/record_demo.py
```

The recording and supporting screenshots are saved under `artifacts/`. Review the video and ensure it shows only the synthetic demo account before submitting.
