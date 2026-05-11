# Cue

**Sync licensing operations platform for Kayu House Music.**

Cue replaces the spreadsheets, scattered email threads, and shared documents that small sync licensing operations typically run on with a single, purpose-built workflow tool. It tracks the work that turns into placements: cold outreach to ad agencies, custom DISCO reels sent in response, briefs and submissions, signed deals, cue sheets filed with PROs, and royalty receipts.

Built and operated by Kayu House Music (PT Surf Jungle Productions, Indonesia).

## Live

Production: [cue.fm](https://cue.fm)

Access by invitation only. Two operators currently use the system: the founder and the Head of Sync and Partnerships.

## What it does

**Outreach (CRM).** The core of the product. Every target agency is a row with contact, country, campaign reference, priority, stage, value, and a complete activity timeline. Stages move through the actual sync outreach pipeline (Researched, Pitched, Bumped, Replied Cold, Replied Warm, On Roster, Brief Received, Submitted, Won, Passed) rather than a generic CRM stage set. The weekly quota that governs the role (50 targets added, 50 pitches sent, follow-ups managed, custom DISCO links built for warm replies) is surfaced on the Overview screen and on the Outreach screen header.

**Reels.** When a target replies asking for music, the response is a custom DISCO playlist tailored to their context. Cue tracks every reel built: which target, which tracks, the DISCO URL, the date, and notes on the selection rationale. Each reel auto-logs an activity on its target so the timeline stays coherent.

**Catalog.** The track list with sync-relevant metadata (BPM, key, mood tags, clearance status, instrumental/vocal versions, stems availability, DISCO URL).

**Deals.** Closed placements with client, usage, territory, term, media, fee, royalty type, cue sheet status, and payment status.

**Cue sheets.** PRO-ready cue sheet records with timing, use, share, and submission state.

**Royalties.** Quarterly receipts by source (BMI, ASCAP, SoundExchange, Mechanical, Foreign Societies, Sync Master).

## Architecture

Single-page React application built with Vite. Client-side state with `localStorage` persistence per user account. Two-account login wall (private tool, not for public access). Deployed on Vercel.

Future migration to Postgres + Supabase is planned when concurrent multi-device access becomes necessary.

## Stack

- React 18
- Vite 5
- Recharts (revenue trend charts)
- Lucide (icons)
- No CSS framework: design system is hand-built with a warm cream and copper editorial palette intended to read as a publishing tool, not a finance dashboard

Fonts: Cormorant Garamond (display), Inter (body), JetBrains Mono (code/labels).

## Local development

```bash
npm install
npm run dev
```

Runs at `http://localhost:5173`.

```bash
npm run build
npm run preview
```

## Deployment

Cue deploys to Vercel from this repository. Pushing to `main` triggers an automatic production deploy. Pull requests get preview URLs.

## Authentication

Cue uses a simple two-account client-side gate. To change passwords or add a user, edit the `USERS` constant in `src/App.jsx` and commit. The application is a private operational tool with no sensitive data and no external attack surface to defend, so production-grade auth is not warranted at this stage. If a third operator joins or the data sensitivity changes, Cue will move to Supabase magic-link authentication.

## Operators

- **Zach Lipkins** — Founder, Kayu House Music. Builds and maintains Cue.
- **Alya Desma Safitri** — Head of Sync and Partnerships. Primary daily operator. Co-authors changes to this repository through GitHub's web UI based on operational friction encountered in the workflow.

## Why this exists

Most independent sync licensing operations run on Google Sheets and email folders. The work has structure (a target progresses through stages, each pitch is followed by a bump, warm replies trigger reel-building, briefs become deals), but spreadsheets cannot enforce that structure or track activity timelines, and email folders cannot answer questions like "which agencies have we pitched in Singapore this quarter and what stage are they in." Cue makes the workflow legible to the team running it and creates a coherent record of the operation over time.

## License

UNLICENSED. This is a private tool maintained by Kayu House Music. The code is public for transparency and as evidence of the underlying engineering work; it is not offered for use, modification, or redistribution.

## Contact

zach@kayu.house
