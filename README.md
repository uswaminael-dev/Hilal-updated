# Hilal (هلال)

A dual Gregorian/Hijri calendar app with productivity and mindfulness features, built as a portfolio piece. Local-first — no backend, no account, all data lives in your browser via IndexedDB.

**[Live demo](#)** · *(deploy to Vercel and drop your URL here)*

![Hilal preview](public/icons/icon-512.png)

## What it does

- **Dual calendar** — every day cell shows both Gregorian and Hijri dates side by side, with a settings toggle between an offline tabular Hijri calculation and live moon-sighting data from the Al Adhan API
- **Islamic occasions** — Ramadan, both Eids, Ashura, Mawlid, and more, auto-marked on the calendar each year
- **Events** — create, edit, and delete events with color, category, priority, and recurrence (daily/weekly/monthly/yearly)
- **Command palette** (⌘K) — jump to today, search events, toggle settings, all keyboard-driven
- **Habit tracking** — daily habit checklist with streak counters and a GitHub-style year heatmap
- **Mood tracker, gratitude notes, reflection journal, Quran reading minutes** — a daily log wrapped around the calendar
- **Pomodoro timer** — focus/break cycles that log study minutes back into the day
- **Yearly review** (`/year`) — habit heatmap, streaks, achievement badges, and trend charts (mood, focus time, reading time, habit completion, event density) — all custom SVG, no charting library
- **Full theming** — light/dark mode, 5 selectable accent colors, adjustable animation intensity
- **PWA** — installable, offline-capable via a hand-rolled service worker (network-first for pages, cache-first for static assets)

## Why it's built this way

- **Local-first, no backend.** Everything — events, habits, mood logs, settings — lives in IndexedDB. There's no server, no auth, no data leaves the browser. This was a deliberate scope decision for a portfolio piece: zero infrastructure cost, instant deploy, and it forced real engineering problems (hydration-safe date math, optimistic writes with IndexedDB persistence, recurrence expansion) instead of just wiring up a CRUD backend.
- **Custom charts, not a charting library.** The year-review trend charts and the habit heatmap are hand-built SVG components. No Recharts/Visx — the goal was full control over the visual language rather than a default chart skin.
- **The ambient background is a live moon-phase visualization**, not decoration — its brightness and drift speed are a function of the actual current lunar illumination, tying the whole interface's atmosphere to the Hijri calendar it's built around.

## Stack

Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS v4 · Framer Motion · Zustand · TanStack Query · IndexedDB (via `idb`) · Radix UI · `cmdk` · Sonner

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | For deployment | Used for `metadataBase`, the sitemap, and `robots.txt`. Defaults to `http://localhost:3000` if unset. |

Copy `.env.example` to `.env.local` and fill in your deployed URL before shipping to production.

### Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
```

Icons are pre-generated and checked in (`public/icons/`). To regenerate them from `scripts/icon-source*.svg`:

```bash
node scripts/generate-icons.js
```

## Project structure

```
app/
  (calendar)/       # main calendar view, year review — shares a layout that
                     # mounts the command palette, event dialog, and data loaders
  settings/         # appearance & calendar preferences
  manifest.ts, robots.ts, sitemap.ts, opengraph-image.tsx   # PWA/SEO, generated at build time
components/
  calendar/         # grid, day cells, month navigation
  events/           # event CRUD, dialogs, forms
  widgets/          # habits, mood, journal, gratitude, Pomodoro
  charts/           # heatmap + trend chart (custom SVG)
  command/          # ⌘K palette
  shared/           # design-system primitives (glass cards, dialogs, toggles)
lib/
  calendar/         # Hijri conversion, moon phase math, recurrence expansion
  stores/           # Zustand stores (one per domain: events, habits, day logs, UI, settings)
  storage/           # IndexedDB wrapper
  productivity/     # streaks, achievements, analytics
public/
  sw.js             # hand-written service worker (see file for the caching strategy)
```

## Known limitations / not yet built

- No prayer times or Qibla direction (scoped out; would reintroduce the `adhan` package)
- No account sync — by design, but means data doesn't follow you across devices
- Recurrence supports daily/weekly/monthly/yearly at a fixed interval, not full RFC 5545 RRULE

## License

MIT
