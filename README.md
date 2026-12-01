# Big Red Rides

Carpools, airport runs and Uber splits, only for Denison students.

- **Live app:** https://bigredrides.app
- **Test it out (sample data, no account needed):** https://bigredrides.app/try
- **How it works (public page):** https://bigredrides.app/about
- **Safety and community guidelines:** https://bigredrides.app/safety
- **Full plan, database design, roadmap, mobile app plan:** [PLAN.md](PLAN.md)

## What it does

| Tab | |
|---|---|
| **Rides** | Feed of upcoming rides with search and filters (Airport, Weekend Trip, Break Travel, Local/Grocery) |
| **My Rides** | Rides you're going on, hosting (with new-request badges), or waiting to hear back on |
| **＋** | Post a ride: **Offer** seats, **Request** a ride, or **Split** an Uber/Lyft |
| **Chats** | Private live group chat for each ride's host and accepted riders |
| **Profile** | Name, class year, password, install-as-app instructions |

Each ride page has the details, **Share**, **Request to join** (or **Offer to drive**), the host's **Accept / Decline**, public questions, **Report**, and the link to the group chat. Hosts and riders get email updates, and admins review every report at `/admin`.

## Built with

Next.js 15 (App Router) + TypeScript + Tailwind · Supabase (Postgres with row-level security, Auth, Realtime) · Vercel · Gmail SMTP for email.

Only `@denison.edu` accounts can exist: a database trigger rejects everything else.

## Run it locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL + publishable key
npm run dev                  # http://localhost:3000
```

With no Supabase keys the app runs in **demo mode** (sample rides, no login). Setup steps for a new Supabase project are in [PLAN.md](PLAN.md#connecting-supabase).

## Project layout

```
src/app/            pages: / (feed), /rides/[id], /rides/[id]/chat, /post, /my-rides,
                    /chats, /profile, /login, /onboarding, /about, /try, /safety, /admin, /api/notify
src/components/     UI pieces (BottomNav, feed cards, ride panels, …)
src/lib/            data access (Supabase queries), email, types
supabase/migrations SQL for tables and security rules; run in order
scripts/            icon generator
```

*A student project. Not an official Denison University service.*

## Posters

Printable US Letter posters with a QR code to bigredrides.app live in `posters/`
(PDFs ready to print). To change the wording or design, edit
`scripts/make-posters.mjs`, then run `node scripts/make-posters.mjs --pdf`.
