# Demo narration (about 2 minutes 20 seconds)

Use only the synthetic `demo@sweety.test` account. Keep the browser window maximised at 1920×1080 and do not show environment files or credentials.

## 0:00–0:20 — Introduction and sign-in

“Hi, this is Sweety, a blood glucose tracking application built with React, Node.js, Express and PostgreSQL. A user can create an account and sign in. Passwords are stored as bcrypt hashes, and the API authenticates each request with a signed token.”

## 0:20–0:45 — Dashboard and readings

“After signing in, the dashboard shows the selected day and four measurement slots: morning fasting, after breakfast, after lunch and after dinner. Each reading is stored against the signed-in user, so one account cannot access another account’s readings.”

## 0:45–1:15 — Validation and adding a reading

“I’ll add a reading for a previous date. The value must be a whole number from 40 to 600 milligrams per decilitre. The server also prevents future dates, duplicate slots and more than four readings per day. Here the invalid value is rejected with a clear message. I’ll now save a valid sample reading.”

## 1:15–1:40 — Editing and deleting

“Readings can be edited and deleted. These operations are scoped by both the reading ID and the authenticated user. The database enforces one reading per slot and date, while a transaction lock protects the four-per-day limit from concurrent requests.”

## 1:40–2:10 — Reports and trend

“The reports show the highest, lowest, average and count. There are three ranges: the selected day, month to date, and the complete previous calendar month. The daily report also lists each slot. The chart visualises the daily average across the selected month.”

## 2:10–2:25 — Close

“The project includes database migrations, a repeatable demo seed, API validation tests, pagination support and setup instructions. This is a personal tracking tool for the assessment, not a medical diagnosis service.”

## Recording options

- **Recommended:** OBS Studio with Display Capture, 1920×1080, 30 FPS and microphone audio. Follow the narration while using the app.
- **Automated silent capture:** run `python scripts/record_demo.py` after the app and database are seeded. It writes a WebM plus screenshots under `artifacts/`.
