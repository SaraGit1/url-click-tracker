# URL Click Tracker

Tiny Next.js app that logs a timestamp every time someone opens
`https://your-app.vercel.app/t/SOME_ID`. Useful for small research studies
where you want to know when each participant opened each link you sent them.

- **`/t/[id]`** — logs the visit (id, UTC timestamp, user agent, IP, referer)
- **`/admin?key=…`** — view per-id counts + recent visits, download CSV
- Storage: **Upstash Redis** (free tier, one-click via the Vercel marketplace)

## Deploy to Vercel

### 1. Push the code to GitHub

```bash
cd url-click-tracker
git init
git add .
git commit -m "initial"
# create an empty repo on github.com, then:
git branch -M main
git remote add origin git@github.com:YOUR_USER/url-click-tracker.git
git push -u origin main
```

### 2. Import into Vercel

1. Go to <https://vercel.com/new> and import the repo.
2. Framework preset should auto-detect **Next.js**. Keep the defaults and click **Deploy**.
3. The first deploy will succeed but visiting `/t/anything` will error until you add the database.

### 3. Add Upstash Redis (storage)

1. In your Vercel project, open the **Storage** tab.
2. Click **Create Database** → **Upstash Redis** (or **Marketplace** → **Upstash**).
3. Pick the free plan and create. Accept the suggested env var names.
4. Vercel will automatically add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
   to the project.

### 4. Set your admin key

In the project's **Settings → Environment Variables**, add:

| Name         | Value              | Environments        |
|--------------|--------------------|---------------------|
| `ADMIN_KEY`  | anything secret    | Production, Preview |

Then from the **Deployments** tab, **Redeploy** the latest deployment so the new env vars take effect.

### 5. Use it

- Send participants: `https://your-app.vercel.app/t/alice-day-1`
- View data:        `https://your-app.vercel.app/admin?key=YOUR_ADMIN_KEY`
- CSV export:       button on the admin page

The `id` can be anything URL-safe. Use whatever scheme helps you
(`participant123`, `alice-email-1`, `cond-A-item-7`, …).

## Local development

```bash
npm install
cp .env.local.example .env.local   # fill in your Upstash creds + ADMIN_KEY
npm run dev
```

Open <http://localhost:3000>.

## What it stores

For each visit to `/t/[id]`:

- `id` — whatever came after `/t/`
- `timestamp` — ISO 8601, UTC
- `ip` — first value of `x-forwarded-for` (Vercel sets this)
- `userAgent` — raw `User-Agent` header
- `referer` — the `Referer` header, if any

If you want to collect less, edit `app/t/[id]/page.tsx`. If you want to redirect
visitors to another page after logging, replace the returned JSX with
`redirect('https://example.com')` from `next/navigation`.

## Security notes

- The admin key sits in the URL. Fine for a small research tool; if you want
  something stronger, replace the key check with HTTP Basic Auth in a
  `middleware.ts`.
- Anyone who knows a `/t/[id]` URL can inflate its count by refreshing. If that
  matters for your study, dedupe by IP + user agent on the admin side.
