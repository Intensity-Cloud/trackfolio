# TrackFolio

A production-grade, front-end-only job & internship application tracker. Kanban board, analytics dashboard, deadline calendar, reminders, and a command palette — all backed by IndexedDB, so your data lives entirely in your browser.

![stack](https://img.shields.io/badge/React-19-5b8def) ![stack](https://img.shields.io/badge/TypeScript-strict-5b8def) ![stack](https://img.shields.io/badge/IndexedDB-Dexie.js-f0a742)

## Quick start

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`). That's it — no backend, no `.env`, no accounts.

To build a production bundle:

```bash
npm run build
npm run preview   # serve the built dist/ locally
```

## Deploying to Vercel

TrackFolio is a static Vite/React app, so it deploys to Vercel with zero configuration.

**Option A — Vercel dashboard**
1. Push this project to a GitHub/GitLab/Bitbucket repo.
2. In Vercel, click **Add New → Project** and import that repo.
3. Vercel auto-detects the Vite framework preset:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Click **Deploy**. No environment variables are required.

**Option B — Vercel CLI**
```bash
npm install -g vercel
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

A `vercel.json` is included so client-side navigation (if you later add routes) falls back to `index.html`; the app currently uses in-memory view state rather than a router, so this is a safety net rather than a requirement. No serverless functions, databases, or secrets are needed — every user's data stays local to their own browser via IndexedDB, so there's nothing to provision on Vercel's end.

## What's inside

- **Kanban board** — Wishlist → Applied → OA/Assessment → Interview → Offer → Rejected → Archived, with physics-based drag-and-drop (dnd-kit + Framer Motion springs), cross-column moves, and a confetti burst when a card lands on **Offer**.
- **Rich application records** — company, role, link, location, work mode, employment type, applied date, deadline, notes, contacts, salary/stipend, resume version references, tags/labels, a full status-change timeline, and per-card reminders.
- **Dashboard** — applications-over-time trend, an Applied → OA → Interview → Offer conversion funnel, tag breakdown, and an upcoming-deadlines list.
- **Calendar view** — month grid showing every deadline and open reminder.
- **Due Soon panel** — an in-app bell that lists everything due within your configured lead time (default 3 days), with one-click "mark done," plus an opt-in browser `Notification` prompt for local alerts (no push/server involved).
- **Command palette** (`Cmd/Ctrl+K`) — add an application, jump straight to a company, switch views, export/import data.
- **Local persistence** — every write goes straight to IndexedDB via Dexie.js. Refresh, close the tab, restart your machine: the board is exactly as you left it.
- **Backup & portability** — Export the whole board to a JSON file, or Import one back in (drag-and-drop or file picker). Import is defensive: malformed, partial, or older-schema records are normalized rather than rejected, so a hand-edited or slightly-stale file won't crash the app.
- **First-load demo data** — a dozen realistic sample applications across every stage so the board looks and feels alive immediately. They're regular records — edit or delete them like anything else.
- **Dark mode by default**, fully responsive (the board scrolls horizontally on narrow screens instead of collapsing), keyboard-focus visible everywhere, and `prefers-reduced-motion` respected.

## Architecture overview

```
src/
  types/            Canonical Application/Stage/Reminder/etc. TypeScript types (single source of truth for the schema)
  db/
    schema.ts        Dexie database definition + versioned migrations
    repo.ts           All read/write operations (CRUD, move/reorder, export, import, seed)
  lib/
    normalize.ts      Defensive parsing: coerces any unknown/partial object into a valid Application
    reminders.ts      "Due soon" aggregation + browser Notification helpers
    importExport.ts   File download/upload helpers for JSON backups
  data/
    demoData.ts       Realistic seed data shown on first load
  hooks/
    useApplications.ts  Live-query hooks (dexie-react-hooks) — components re-render automatically on any DB write
  store/
    uiStore.ts        Zustand store for transient UI state only (open modals, selected card, filters, toasts) — never persisted, never the source of truth for application data
  components/
    board/            KanbanBoard (dnd-kit DndContext), StageColumn, TagFilterBar, OfferCelebration
    cards/             ApplicationCard, ApplicationDrawer (full editor), CreateApplicationModal
    dashboard/          Dashboard (Recharts), CalendarView
    commandPalette/     Cmd/Ctrl+K palette (cmdk)
    reminders/          DueSoonPanel
    layout/             TopBar, ImportModal
    ui/                  Shared primitives: Button, Modal, Badge, Input/Textarea/Select, Toast
```

### Data flow

Dexie (`db/schema.ts`) is the single source of truth. Every mutation goes through `db/repo.ts`, never through raw Dexie calls scattered across components — this keeps timeline/history bookkeeping (e.g. appending a `statusHistory` entry on every stage change) in one place. Components read data with `useLiveQuery` (via the hooks in `hooks/useApplications.ts`), so **any** write anywhere in the app is immediately reflected everywhere, with no manual cache invalidation.

`store/uiStore.ts` (Zustand) holds only ephemeral UI state — which modal is open, the current filter text, which card is selected. It intentionally never stores application data, so there's exactly one place data can live and one place it can go stale.

### Schema safety & migrations

`Application` (in `types/index.ts`) is the full schema. Because IndexedDB is schemaless outside of declared indexes, most new *optional* fields can be added directly to the type with no migration at all. When an actual index or table needs to change, a new `db.version(n)` block is added in `schema.ts` (existing version blocks are never edited), with an `.upgrade()` callback that backfills sane defaults on existing rows.

Import is routed through `lib/normalize.ts`, which coerces arbitrary JSON — from an older export, a hand-edited file, or a corrupted one — into valid `Application` objects field-by-field, rather than trusting the shape blindly. A record only gets skipped if it has no usable company or role; everything else gets a safe default so one bad row can't sink an entire import.

### Why no backend

Everything specified — the board, analytics, calendar, reminders, and backup/restore — is achievable entirely client-side. IndexedDB via Dexie gives durable, structured local storage; JSON export/import gives you a manual way to move between devices or back up externally, since there's no server to sync through. Browser notifications are opt-in and local-only (no push infrastructure required).

## Tech stack

| Concern | Library |
|---|---|
| Framework / build | React 19, Vite, TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| Drag-and-drop | dnd-kit (`core`, `sortable`, `utilities`) |
| Charts | Recharts |
| Local database | Dexie.js (IndexedDB) + dexie-react-hooks |
| Command palette | cmdk |
| Transient UI state | Zustand |
| Icons | lucide-react |
| Dates | date-fns |

## Known limitations

- Resumes are tracked by **filename reference only** — TrackFolio doesn't store or upload actual files, since the brief calls for a front-end-only tool with no backend to hold them.
- Browser `Notification` prompts only fire while the tab is open in that browser profile; they are not push notifications and won't survive a closed tab or a different device. Use Export/Import to move your board between browsers or machines.
- There's no cloud sync by design — Export produces a portable JSON snapshot you control.
