# Local setup on Windows 11 (PowerShell)

## 1. Prepare dependencies

Install Node.js 22 LTS and Docker Desktop, or create a Neon PostgreSQL database. Open PowerShell in the project root. To start the bundled local PostgreSQL service, run:

```powershell
docker compose up -d db
npm install
Copy-Item .env.example server/.env
notepad server/.env
```

Edit `server/.env` and set `DATABASE_URL` to your local PostgreSQL URL or Neon **pooled** connection string. Replace the `JWT_SECRET` placeholder with a long random value. Generate one without printing any existing environment file:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Paste the generated value into `server/.env`. Never commit this file.

## 2. Create the schema and demo account

```powershell
npm run db:migrate --workspace server
npm run db:seed --workspace server
npm test
npm run build
```

## 3. Start the app

```powershell
npm run dev
```

Open `http://localhost:5173`. The API is served at `http://localhost:4000`; Vite proxies `/api` requests to it.

Demo login:

- Email: `demo@sweety.test`
- Password: `SweetyDemo123!`

## 4. Record the assessment video

For a narrated video, use OBS Studio at 1920×1080, 30 FPS with microphone audio and follow `docs/demo-narration.md`. For an automated silent recording and screenshots, run:

```powershell
py -m pip install playwright
py -m playwright install chromium
py scripts/record_demo.py
```

The video and screenshots are written to `artifacts/`. Review the video, check the duration is 2–3 minutes, and make sure only synthetic demo data is visible.

## 5. Push after the demo has been captured and reviewed

The project archive preserves its six local commits. Add the empty GitHub repository as `origin` and push the verified `main` branch:

```powershell
git remote add origin https://github.com/Devsrinivas69/sweety-glucose-tracker.git
git push -u origin main
```

If you already configured `origin`, use `git remote set-url origin https://github.com/Devsrinivas69/sweety-glucose-tracker.git` before pushing. Keep the WebM file in `artifacts/` out of Git; send the reviewed video or a shareable recording link separately with the submission email.
