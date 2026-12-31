# CloudWise

## 1. Project overview

- **Project name:** CloudWise
- **Student name:** Ayush Belwal
- **Roll number:** 2500320100364
- **Problem chosen:** Problem 2
- **Summary:** Recommends cloud models and estimates monthly ABES Cloud workload costs.

CloudWise is a Next.js web application for the ABES Engineering College Cloud Hackathon 2026. It takes a workload, recommends a service model and deployment model, compares monthly costs using the fictional ABES Cloud rate card, simulates 24-hour elasticity, and stores scenarios in Neon PostgreSQL.

## 2. System parameters

All fixed values are stored in `src/config/cloud-config.ts`.

| Parameter | Value |
|---|---|
| Target utilisation | 0.70 |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Billing month | 30 days |
| Hours per month | 720 |
| IaaS VM Small | ₹4/hour, 100 requests/second |
| IaaS VM Medium | ₹8/hour, 200 requests/second |
| IaaS VM Large | ₹16/hour, 400 requests/second |
| Reserved IaaS | 40% discount, all 720 hours billed |
| PaaS app instance | ₹6/hour, 150 requests/second |
| SaaS subscription | ₹150/user/month |
| On-premise server | ₹2,40,000 one-time, 400 requests/second |
| On-premise power and upkeep | ₹3,000/month |
| On-premise amortisation | 36 months |
| Storage | ₹2/GB-month |
| Data transfer out | ₹5/GB |

Monthly on-premise cost = (240000 / 36) + 3000.

## 3. Technical architecture

CloudWise is one Next.js codebase. After deployment it is split across two hosts:

- **Frontend on Vercel:** Next.js App Router pages and React components, styled with Tailwind CSS. Charts use Recharts. The browser loads the UI from Vercel.
- **Backend on Render:** The same Next.js project runs as a web service and serves `/api/estimate`, `/api/scenarios`, `/api/scenarios/[id]` and `/health`. There is no separate Express server.
- **Database on Neon:** Neon PostgreSQL stores saved scenarios. The Render backend uses Drizzle ORM and the Neon serverless driver. Queries run only on the server.

The Vercel frontend calls the Render backend. The Render backend talks to Neon. Database credentials stay on Render.

These services were selected because they can run on free tiers and keep the architecture small enough to explain in a viva.

**Architecture diagram:** `[PLACEHOLDER: architecture diagram link]`

## 4. Proof of zero cost

Free-tier services intended for this project:

- Vercel Hobby / free hosting for the frontend
- Render free web service for the backend
- Neon free PostgreSQL
- GitHub for source control

**Declaration (student to confirm):** No payment card was entered and no paid plan was started.

Student confirmation: `[ ] I confirm that no payment card was entered and no paid plan was started.`

## 5. Scaling to 800 users

If 800 students opened CloudWise at the same time, Vercel would start multiple serverless function instances to handle the HTTP requests. The calculation endpoints are CPU-light, so the Next.js app itself would usually keep responding.

The more likely first failure is the database. Each serverless invocation can open a connection to Neon. Free-tier Neon plans have connection limits, compute limits and storage limits. A sudden burst of scenario saves or scenario-page loads could exhaust those connections or hit the free-tier request budget.

Serverless scaling helps the web/API layer grow with traffic. Neon connection pooling, for example through the pooled connection string, helps many short-lived Vercel functions share a smaller set of database connections.

Free-tier limits still apply. CloudWise does not have unlimited capacity, and this project does not claim that 800 simultaneous users are guaranteed to be handled successfully.

## 6. Setup and API

### Local setup

1. Install Node.js 20.9 or later.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env.local` and fill in the values:

```bash
copy .env.example .env.local
```

4. Create a free Neon project and paste the connection string into `DATABASE_URL`.
5. Set `ROLL_NUMBER` to the university roll number.
6. Start the app:

```bash
npm run dev
```

The schema is created automatically on the first successful database call. You can also run `sql/schema.sql` in the Neon SQL editor.

### Environment variables

| Name | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | Render backend | Neon PostgreSQL connection string. Server-side only. |
| `ROLL_NUMBER` | Render backend | University roll number returned by `/health`. |
| `FRONTEND_URL` | Render backend | Vercel frontend URL, used for CORS. |
| `BACKEND_URL` | Vercel frontend | Render backend URL, used for server-side scenario loading and rewrites. |
| `NEXT_PUBLIC_API_BASE_URL` | Vercel frontend | Render backend URL used by browser API calls. |
| `RENDER_GIT_COMMIT` | Render backend | Provided automatically by Render. Used as the deployed commit hash. |
| `VERCEL_GIT_COMMIT_SHA` | Vercel | Provided automatically by Vercel. |

### API endpoints

#### `POST /api/estimate`

Accepts workload JSON and returns the recommendation, cost breakdown, elasticity simulation and SLA breach hours.

#### `GET /health`

Returns:

```json
{
  "status": "ok",
  "roll_no": "2500320100364",
  "problem": 2,
  "commit": "DEPLOYED_GIT_COMMIT_SHA"
}
```

On Render, `commit` is read from `RENDER_GIT_COMMIT`. The health endpoint is served by the backend.

#### `POST /api/scenarios`

Saves a named scenario to Neon and returns the shareable URL.

#### `GET /api/scenarios`

Returns all saved scenarios.

#### `GET /api/scenarios/[id]`

Returns one saved scenario.

### Deploy backend on Render

1. Push the latest code to GitHub.
2. Open [https://render.com](https://render.com) and sign in with GitHub.
3. Click **New +** → **Web Service**.
4. Connect `ayushbelwal26/cloud-project`.
5. Use these settings:
   - Runtime: Node
   - Build command: `npm install && npm run build`
   - Start command: `npx next start --hostname 0.0.0.0 --port $PORT`
   - Plan: Free
6. Add environment variables:
   - `DATABASE_URL` = your Neon connection string
   - `ROLL_NUMBER` = `2500320100364`
   - `FRONTEND_URL` = your Vercel URL, after the frontend is deployed. You can add this later and redeploy.
7. Create the web service and wait until it is live.
8. Copy the Render URL, for example `https://cloudwise-backend.onrender.com`.
9. Open `https://YOUR-RENDER-URL.onrender.com/health` and confirm it returns JSON.

### Deploy frontend on Vercel

1. Open [https://vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New…** → **Project**.
3. Import `ayushbelwal26/cloud-project`.
4. Framework preset: Next.js.
5. Add environment variables:
   - `BACKEND_URL` = your Render backend URL
   - `NEXT_PUBLIC_API_BASE_URL` = your Render backend URL
6. Do **not** put `DATABASE_URL` on Vercel. The frontend does not talk to Neon directly.
7. Deploy and copy the Vercel URL.
8. Go back to Render, set `FRONTEND_URL` to the Vercel URL, and redeploy the backend.

### After both are live

1. Open the Vercel URL and analyse a workload.
2. Save two scenarios.
3. Refresh a `/scenario/{id}` page.
4. Compare the two scenarios.
5. Check both:
   - `https://YOUR-VERCEL-URL.vercel.app/health`
   - `https://YOUR-RENDER-URL.onrender.com/health`

## 7. Important links

- Live frontend: `[PLACEHOLDER: live Vercel frontend URL]`
- Live backend: `[PLACEHOLDER: live Render backend URL]`
- Health endpoint: `[PLACEHOLDER: live Render health URL]`
- GitHub repository: `https://github.com/ayushbelwal26/cloud-project`
- Demo video: `[PLACEHOLDER: demo video URL]`

## 8. Declaration

AI tools used: Antigravity (AI coding assistant) for project setup, configuration, and verification.

I, Ayush Belwal, am responsible for understanding and explaining all code in this project, including the recommendation rules, cost formulas, elasticity simulation, database access and API routes.
