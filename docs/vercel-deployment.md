# Deploying Sweety to Vercel with Neon PostgreSQL

This repository is configured as one Vercel project:

- Vite serves the React app from `client/dist`.
- `api/[...path].js` exposes the Express API as a Node.js Function (ES modules are enabled in the root package).
- `/api/*` remains the API prefix in both local development and Vercel.
- PostgreSQL is external and must be provisioned before using the API.

## Local PostgreSQL option

For local development without Neon, start the bundled PostgreSQL 16 service with `docker compose up -d db`. The `.env.example` connection URL matches its local credentials. This container is only for development; use Neon for the deployed project.

## 1. Import the GitHub repository into Vercel

After the verified source is pushed to `main`, import `Devsrinivas69/sweety-glucose-tracker` into the Vercel team. Keep the project Root Directory at the repository root. The checked-in `vercel.json` sets the install command, build command and output directory. The first build can create the frontend deployment before the database environment variables are added; API requests will not work until Neon is configured.

## 2. Provision PostgreSQL

In the Vercel project, open Storage / Marketplace and add the Neon Postgres integration. Complete the Neon account authorization, create a database/branch, and connect it to the Sweety project. Use the **pooled** PostgreSQL connection string; the hostname normally includes `-pooler`.

The app uses node-postgres (`pg`) and a low per-instance pool size for serverless functions. Do not commit or paste the connection string into source code.

## 3. Configure Vercel environment variables

Set these for Production and Preview:

- `DATABASE_URL`: Neon pooled PostgreSQL connection string.
- `JWT_SECRET`: high-entropy secret, at least 32 characters.
- `JWT_EXPIRES_IN`: `1d` (optional; defaults to `1d`).
- `CLIENT_ORIGIN`: the production site origin, e.g. `https://sweety-glucose-tracker.vercel.app`.
- `NODE_ENV`: Vercel normally sets this automatically for production.

For a single-origin deployment, the browser uses relative `/api` requests, so no `VITE_API_BASE_URL` is needed. Never expose `DATABASE_URL` or `JWT_SECRET` as `VITE_*` values.

## 4. Run the migration and seed

Run these commands from the repository root on a trusted machine with the same `DATABASE_URL` and a valid `JWT_SECRET` in `server/.env`:

```bash
npm install
npm run db:migrate --workspace server
npm run db:seed --workspace server
npm test
npm run build
```

The demo account is `demo@sweety.test` / `SweetyDemo123!`; it contains synthetic data only. Keep this account for the assessment walkthrough only. Do not use the sample password for a production application with real users.

## 5. Deploy and verify

Push the reviewed commit to `main` after the demo recording is captured and reviewed. Vercel Git integration then builds and deploys the commit. Check `https://<deployment-domain>/api/health`; a healthy response includes `"database":"connected"`. Also test registration/login and a complete reading/report flow in the deployed site before submitting it to Kenpath.

## 6. Demo video

Capture and review the 2–3 minute walkthrough before the final submission push. See `docs/demo-walkthrough.md` and `docs/demo-narration.md`. The Python Playwright helper `scripts/record_demo.py` records a synthetic-data walkthrough to `artifacts/sweety-demo.webm`; use OBS Studio to include microphone narration. Do not record real patient information, secrets, terminal environment output or credentials.
