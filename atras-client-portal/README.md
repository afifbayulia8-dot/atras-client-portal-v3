# PT Atras Client Portal (v5)

Client portal for **PT. Atras Teknologi Inovatif** — project tracking, indent items, permits, photo documentation, documents, commercials, RFQs and a timestamped activity log (`DD MMM YYYY, HH:mm WIB`). Initial client: **PT. Believe Music Indonesia**; multi-client ready.

Built with Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · lucide-react.

## v5 — Phase 1 (this commit)

- **Brand**: transparent Atras logo assets in `public/brand/` (`logo-atras*.png`, `wordmark*.png`, `logo-mark*.png`) used via `components/Logo.tsx` across intro, gate, login and header. Palette tuned to the logo (navy `#1b3263`, accent `#3d98d6`).
- **3-second intro** (`/`) with glass-bar sweep + Skip → **entry gate** with **"Track your project"** → `/login`.
- **Replay Intro** link on `/login` (`/?intro=1`).
- **Glass Bars click animation** (`components/GlassBars.tsx`): every press on buttons, links, tabs, cards and rows sweeps thin translucent glass bars (backdrop-blur, ~280 ms) with `scale-[0.98]` press. Fully disabled under `prefers-reduced-motion`.
- All v4 features (dashboard, projects with 7 tabs, RFQ, client info, about, roles) are kept.

## Demo mode

This version runs fully in the browser with **mock data** (sample Believe Music projects) persisted in `localStorage`. No backend or env vars are needed, so it deploys to Vercel as-is.

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | `admin@atras.demo` | `Atras@2026` |
| Client (Believe) | `client@believe.demo` | `Believe@2026` |

- Uploads (PDF/photos) are stored in the browser for demo: photos are compressed, files > 1.5 MB keep metadata only.
- Super Admin can reset sample data from the ↺ icon in the top bar.
- Data is **per browser** — the client and admin only "see" each other's changes when using the same browser. Connecting a real backend fixes this.

> ⚠️ Demo authentication is not secure (credentials live in client code). Do not put real client data in this build.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. Vercel → **Add New… → Project** → import the repo.
3. Framework preset: **Next.js** (auto-detected). No environment variables needed. Deploy.

Every push to `main` will redeploy automatically.

## Structure

```
app/
  login/                      Sign in + forgot password
  (portal)/layout.tsx         Route guard + compact top nav + page transitions
  (portal)/dashboard/         KPI strip, Recent Activity (filter chips), projects
  (portal)/projects/          Project list + [projectId] workspace (7 tabs via ?tab=)
  (portal)/request-quotation/ Client RFQ builder / Admin RFQ inbox
  (portal)/client-info/       Company profile, PICs, site notes
  (portal)/about/             ATI corporate profile
components/
  CommentThread.tsx           <CommentThread entityType entityId … /> used everywhere
  ActivityFeed.tsx            Timestamped log with filters
  project/*Tab.tsx            Overview, Indent, Permits, Photos, Documents, Commercials, Activity
  ui/                         Modal, Drawer, Toast, Tabs (sliding indicator), Dropzone, …
lib/
  store.tsx                   Data store + role checks + ActivityLogger (every write is logged)
  seed.ts                     Sample data
  types.ts                    Data model
```

## Role safety

- `client`: read-only on everything in their own `clientId`; can comment, submit RFQs, download files, and upload photos only when the admin enables it per project.
- `super_admin`: all clients/projects, full CRUD. Every create/update/delete writes `{ id, clientId, projectId, entityType, entityId, actorName, actorRole, actionLabel, description, timestamp, targetUrl }` to Recent Activity.
- Edit controls are hidden for clients **and** the store rejects client writes (`lib/store.tsx`). With a real backend, enforce the same rules server-side (e.g. Supabase Row Level Security on `client_id`).

## Next step: real backend

Swap `lib/store.tsx` for Supabase (Auth + Postgres + Storage + RLS). The data model in `lib/types.ts` maps 1:1 to tables.
