# Deploying OptionLens

The repository is Docker-first: `docker compose up --build` is the fastest way to
run the whole stack on one machine. This guide covers the hosted setup used for
the assignment (Render + Vercel + managed databases), plus the demo/video
checklist.

## 0. Push to GitHub first

```bash
git remote add origin https://github.com/<you>/optionlens.git
git branch -M main
git push -u origin main
```

Keep the repository public, or private and shared with the reviewer. `.env` is
git-ignored; only `.env.example` is committed.

## 1. PostgreSQL — Neon (or Supabase)

1. Create a project and a database.
2. Copy the pooled connection string. It must look like
   `postgresql://user:password@host/db?sslmode=require`.
3. Keep it for `DATABASE_URL`.

The API runs `prisma migrate deploy` inside its Docker `CMD`, so the schema is
created on the first boot. No manual migration step is needed, but it is safe to
run once yourself:

```bash
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma
```

## 2. MongoDB — Atlas

1. Create a free M0 cluster and a database user.
2. Network access: allow the API host. For a demo, `0.0.0.0/0` is acceptable
   (document it as a demo-only choice).
3. Copy the SRV URI for `MONGODB_URI`
   (`mongodb+srv://user:password@cluster/optionlens`).

## 3. API — Render (Docker)

Create a **Web Service** from the repository:

| Setting              | Value                 |
| -------------------- | --------------------- |
| Environment          | Docker                |
| Dockerfile path      | `apps/api/Dockerfile` |
| Docker build context | `.` (repository root) |
| Health check path    | `/api/health`         |
| Plan                 | Free                  |

Environment variables:

```text
DATABASE_URL      = <Neon connection string>
MONGODB_URI       = <Atlas SRV URI>
JWT_SECRET        = <long random string>
JWT_EXPIRES_IN    = 7d
RISK_FREE_RATE    = 0.065
CORS_ORIGIN       = https://<your-vercel-app>.vercel.app
SEED_DEMO         = true
DEMO_EMAIL        = demo@optionlens.app
DEMO_PASSWORD     = demo1234
EXPLAIN_PROVIDER  = mock
OPENAI_API_KEY    = <optional; only if EXPLAIN_PROVIDER=openai>
OPENAI_MODEL      = gpt-4o-mini
```

Do **not** set `PORT` manually: the API reads `process.env.PORT` and binds to
`0.0.0.0`, so it works with Render's assigned port. Wait for the health check;
the first boot creates the demo user once Postgres is reachable.

Verify:

```bash
curl https://<api-host>/api/health
# {"status":"ok","service":"optionlens-api",...}
```

## 4. Web — Vercel

1. Import the same repository.
2. **Root Directory:** `apps/web`.
3. Framework preset: Next.js (auto-detected).
4. Environment variable:
   `NEXT_PUBLIC_API_URL=https://<api-host>` — **no `/api` suffix**.
5. Deploy.

Then go back to Render and set `CORS_ORIGIN` to the final Vercel URL
(`https://<app>.vercel.app`), and redeploy the API. If you use a custom domain,
include it too (comma-separated list).

> `NEXT_PUBLIC_API_URL` is baked in at build time. If you change it, redeploy the
> web app, not just the API.

## 5. Post-deploy smoke test

Use the sample chain (`sample-option-chain.csv`) and the demo login
`demo@optionlens.app` / `demo1234`:

1. Open the web URL, log in, download the sample CSV from the landing page.
2. Upload it with spot `24000`, lot size `75`, snapshot `2026-12-01 09:20 IST`.
3. The builder opens on a long straddle. Apply **Bull call spread**.
4. Preview, then save. Check max profit/loss and breakevens.
5. Open results: expiry + today curves, Greeks table, IV smile card.
6. Click **Explain in plain English**; provider should read `mock` (or `openai`).
7. Try a bad CSV (bid above ask) and confirm the row-level error is shown.

## 6. Update the submission links

Replace the placeholder in `README.md`:

```md
- **Live app:** https://<your-app>.vercel.app
```

Add the API URL and the demo credentials there too, then commit and push.

## 7. Screen recording outline (5–7 minutes, English)

1. **0:00–0:30** — What OptionLens does and the stack (Next.js, NestJS,
   Postgres/Prisma, Mongo/Mongoose, pure engine).
2. **0:30–1:30** — Demo: landing page, demo login, download/upload the sample
   chain, show validation errors on a deliberately bad file.
3. **1:30–3:00** — Builder: presets, add/remove legs, premiums from the chain,
   preview, save; results page: payoff at expiry vs today, max profit/loss,
   breakevens, Greeks table, IV smile.
4. **3:00–4:30** — Walk through `packages/engine/src/strategy.ts`: exact
   piecewise-linear payoff, breakevens, terminal slope and `Unlimited`.
5. **4:30–5:30** — Walk through `impliedVolatility.ts`: no-arbitrage bounds,
   Newton–Raphson with analytic vega, bisection fallback, marked legs.
6. **5:30–6:30** — Explain button: show the prompt in
   `apps/api/src/explain/prompt.ts` and the output; mention the mock provider.
7. **6:30–7:00** — Part B: the inverted realised P&L for shorts (line 24), why
   it ranks first, and the Jest test that catches it.

Record with OBS or the Windows Xbox Game Bar, keep it under 7 minutes, and upload
it unlisted (YouTube/Drive) with view access for the reviewer.
