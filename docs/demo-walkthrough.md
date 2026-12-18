# 2–3 minute assessment demo walkthrough

Use a maximised 1920×1080 browser window and the synthetic demo account only. Start the backend and frontend locally, or point `BASE_URL` at the deployed application. Run the seed script first so the dashboard has sample data.

1. **0:00–0:20 — Sign in.** Show the Sweety sign-in screen, sign in as `demo@sweety.test`, and point out that the dashboard belongs to the signed-in account.
2. **0:20–0:45 — Dashboard.** Show the selected date, daily summary metrics and the four reading slots.
3. **0:45–1:15 — Validation and create.** Select yesterday, add a morning reading, first try `601` mg/dL to show the validation message, then save `118` mg/dL.
4. **1:15–1:40 — Edit and delete.** Change the new reading to `123` mg/dL, save it, then delete it after confirming.
5. **1:40–2:10 — Reports and chart.** Return to today's seeded date. Show daily, month-to-date and previous-month statistics and the monthly trend chart.
6. **2:10–2:35 — Technical close.** Mention bcrypt password hashing, JWT authentication, per-user query scoping, PostgreSQL uniqueness and transaction locking, plus the test suite.

Do not show `.env`, database credentials, JWT secrets or real patient data. The demo account and glucose values are synthetic and for assessment demonstration only.

## Automated recording

The Playwright helper `scripts/record_demo.py` performs this flow and saves a WebM video plus screenshots to `artifacts/`. It assumes the app has been seeded and the demo account is available at `BASE_URL`.
