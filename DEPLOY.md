# Put Dukaan Diary online (permanent) — click by click

## 0. Before you start
Use a FRESH extract of this folder. Do NOT copy your `.env` file into it (that file holds secrets and must never go to GitHub).

## 1. Neon (database) — 2 minutes
1. neon.tech → log in → **Create project** (any name, e.g. dukaan-diary, pick the region nearest India if offered).
2. On the project page click **Connect** → copy the **connection string** (starts with `postgresql://`). Keep it for step 3.

## 2. GitHub (code) — 5 minutes
1. Open your new empty repository (Private).
2. Click **uploading an existing file** (or Add file → Upload files).
3. Open this `dd` folder on your computer, select EVERYTHING inside it (core, server, web, tests, package.json, render.yaml, .gitignore, README.md, DEPLOY.md, .env.example) and drag it into the browser.
   Check the list: there must be NO file called `.env`. Folders must keep their names.
4. Click **Commit changes**.

## 3. Render (server) — 5 minutes
1. render.com → **New +** → **Web Service** → connect your GitHub → pick the new repository.
2. Settings: Runtime **Node** · Build Command `npm install` · Start Command `npm start` · Instance type **Free**.
3. Open **Environment** → add these variables:
   - `DATABASE_URL` = the Neon connection string from step 1
   - `APP_SECRET` = any long random text (e.g. mash 40 random letters/numbers). Keep it forever.
   - `OTP_MODE` = `console`
   - `GEMINI_API_KEY` and `GROQ_API_KEY` = your free keys (optional)
4. Click **Create Web Service** and wait for "Live".
5. Open your address (looks like https://dukaan-diary-xxxx.onrender.com). Add `/api/health` to check it says `ok`.

## 4. Login codes while testing
Real SMS/email comes in Step 6. For now the 6-digit code appears in Render → your service → **Logs**.

## 5. Install on your phone
Open the address in Chrome on your phone → tap **⬇ Install app** (or Chrome menu ⋮ → Install app / Add to Home screen). On iPhone use Safari → Share → Add to Home Screen.

## Good to know
- Free Render servers go to sleep after some idle time; the first open can take up to a minute. Check Render's current free plan limits.
- To update the app later: change files in GitHub → Render redeploys automatically. Change `VERSION` in `web/sw.js` when screens change, so phones show the "Update" button.
