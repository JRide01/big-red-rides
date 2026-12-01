# Big Red Rides: MVP Plan

Rides, carpools and Uber splits for Denison students only.

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js 15 (App Router) + TypeScript** | A mobile-first web app (PWA) ships to every phone today with no App Store review. It has a huge tutorial ecosystem and deploys in one click. |
| Styling | **Tailwind CSS** | Fast to build mobile layouts without writing CSS files. |
| Backend | **Supabase** (Postgres, Auth, Realtime, Storage) | One service covers login, database, live group chat and security rules. You write SQL instead of running a server. Free tier is plenty for one campus. |
| Auth | Supabase **email OTP / magic link**, restricted to `@denison.edu` | No passwords to manage. The domain rule is enforced inside the database (see the trigger in the schema), not only in the UI. |
| Hosting | **Vercel** | Free and built for Next.js; every push deploys automatically. |
| Native later | **Expo (React Native)** | Reuses the same Supabase backend, TypeScript types and most logic. Start it once the web MVP has real users. |

**Why not Firebase?** It also works, but ride data is relational (rides ↔ members ↔ messages). Postgres plus row-level security models that more cleanly than Firestore documents, and SQL is a more transferable skill.

**Why not Expo first?** Getting into the App Store adds weeks (developer account, review, TestFlight). A link texted to a class GroupMe gets users on day one.

## 2. Database schema

Full SQL with security rules: [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)

```
auth.users ──1:1── profiles
                     │ id, email, full_name, class_year, avatar_url
                     │
                     ├──< rides            (host_id)
                     │      id, kind [offer|request|split],
                     │      category [airport|weekend|break|local],
                     │      origin, destination, depart_at, flexible_mins,
                     │      seats, seats_filled, price_per_seat, est_total_cost,
                     │      notes, status [open|full|completed|cancelled]
                     │
                     ├──< ride_members     (user_id, ride_id)  ← "Requests"
                     │      seats, status [pending|accepted|declined|left], note
                     │
                     ├──< ride_comments    (author_id, ride_id) public Q&A
                     │
                     └──< messages         (sender_id, ride_id) private group chat
```

Key decisions:
- **One `rides` table for all three post types.** `kind` says which, so the feed is a single query and filters are just `WHERE` clauses.
- **"Requests" means two things.** A *ride request post* is a `rides` row with `kind = 'request'`. A *request to join* someone's ride is a `ride_members` row. Accepting someone sets `status = 'accepted'`, and a trigger updates `seats_filled` and flips the ride to `full` automatically.
- **The group chat is just `messages` scoped to a ride.** Security rules only let the host and accepted members read or send. Supabase Realtime pushes new messages live.
- **Denison-only is enforced in Postgres.** A trigger on `auth.users` rejects any non-`@denison.edu` sign-up, even if someone bypasses the UI.

## 3. Four-week roadmap

### Week 1: Foundations and login
- [x] Scaffold Next.js + Tailwind + Supabase client *(done)*
- [x] Feed screen with filters on sample data *(done)*
- [x] Create a Supabase project and run `0001_init.sql` (and `0002_joining.sql`) in the SQL editor *(done)*
- [x] Put keys in `.env.local`, so the Feed reads real (empty) data *(done)*
- [x] Login page: enter email → check it ends in `@denison.edu` → send a 6-digit code → verify *(done)*
- [x] Middleware that sends signed-out users to `/login` *(done)*
- [x] Profile setup screen after first login (name, class year) *(done)*
- [x] Set up Supabase Auth (see "Connecting Supabase" below) *(done: Gmail SMTP, 6-digit codes)*
- [x] Deploy to Vercel and set the Supabase auth redirect URL to it *(done: big-red-rides.vercel.app)*

### Week 2: Posting and ride details
- [x] "Post a ride" form with three modes (Offer / Request / Split) that change which fields show *(done)*
- [x] Validation: future date, seats 1–8, price ≥ 0 *(done)*
- [x] Ride detail page `/rides/[id]`: full info, host, seats, public comments *(done)*
- [ ] "My Rides" tab: rides I host and rides I've joined
- [ ] Edit your own ride *(cancel is done)*

### Week 3: Matching and group chat
- [x] "Request to join" button, which creates a `ride_members` row (pending) *(done)*
- [x] Host sees pending requests and taps Accept or Decline *(done)*
- [x] Private chat page `/rides/[id]/chat`, live with Supabase Realtime *(done)*
- [x] "Chats" tab listing every ride you're in *(done: /chats)*
- [ ] Email notification when you're accepted (Supabase Edge Function + Resend)

### Week 4: Polish, safety, launch
- [ ] PWA: manifest and icons so students can "Add to Home Screen"
- [x] Report a ride or chat, safety guidelines page, and an admin view to review reports *(done: `/safety`, `/admin`, `0004_safety.sql`)*
- [ ] Auto-hide rides once `depart_at` has passed; mark completed
- [ ] Empty states, loading states, error messages
- [ ] Test with 5–10 friends; fix what confuses them
- [ ] Launch before a break (Thanksgiving or winter is ideal, since airport demand spikes)

### After the MVP
- Expo native app on the same backend, with push notifications
- Ride reminders the night before
- Venmo handle on profiles for easy payback
- "Notify me" alerts for routes like *CMH, Nov 25*

## 4. Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

Without Supabase keys the app runs in **demo mode**: the Feed shows sample rides, and the login screen accepts any 6-digit code without sending email.

### Connecting Supabase

1. Create a free project at supabase.com.
2. **SQL Editor** → run the files in `supabase/migrations/` in order (`0001` to `0004`). The last one makes the first account an admin; add more admins with `insert into public.admins (user_id) select id from public.profiles where email = '...';`
3. **Project Settings → API Keys** → copy the URL and publishable key into `.env.local` (start from `.env.example`). Restart `npm run dev`.
4. **Authentication → Sign In / Providers**: keep Email enabled. Turn **Confirm email** off if you want new accounts to work immediately (prototype); leave it on to make students click a link once.
5. **Authentication → URL Configuration**: add `http://localhost:3000/auth/callback` and your Vercel URL + `/auth/callback` to Redirect URLs.
6. **Email** (only needed for notifications and confirmation links): Authentication → Emails → SMTP Settings, using Gmail (`smtp.gmail.com`, port 587, an app password). On Vercel, set `GMAIL_USER` and `GMAIL_APP_PASSWORD` for the notification emails.

### How login works (prototype)

- `src/app/login/page.tsx`: **Sign in** or **Create account** with a Denison email and a password (8+ characters). Non-Denison emails are rejected on screen.
- The database trigger in `0001_init.sql` is the real gatekeeper: even a hand-crafted request with a non-Denison email can't create an account.
- `src/app/onboarding/page.tsx`: after creating an account, the student picks a name and class year.
- `src/app/profile/page.tsx`: edit name/year, set or change password, sign out.
- `src/middleware.ts`: every page except `/login`, `/auth/*` and `/api/*` requires a signed-in user (the API routes check sign-in themselves).

### Switching to Denison single sign-on (production)

Students already log in to Denison systems with their Denison account + Duo. The production version should use that instead of its own passwords:

1. Denison IT registers Big Red Rides as a SAML application in Denison's identity provider and gives you its metadata URL.
2. Supabase supports SAML 2.0 SSO (Pro plan): add Denison as an SSO provider with that metadata, restricted to the `denison.edu` domain.
3. Replace the login form with one button that calls `supabase.auth.signInWithSSO({ domain: "denison.edu" })`. Duo happens on Denison's side.
4. Everything after sign-in (profiles, rides, security rules) stays the same, because it's keyed to the Supabase user.

## Site structure

| Tab | Path | What it's for |
|---|---|---|
| Rides | `/` | Feed of upcoming rides with search and filters. Tap a ride → `/rides/[id]` |
| My Rides | `/my-rides` | Going (accepted), Hosting (with new-request badges), Requested (pending), Past & closed |
| ＋ | `/post` | Post an offer, request or Uber split |
| Chats | `/chats` | Group chats you're in → `/rides/[id]/chat` |
| Profile | `/profile` | Name, class year, password, links to Safety and (for admins) Admin, sign out |
| (public) | `/safety` | Safety and community guidelines |
| (admins) | `/admin` | Review reports, mark resolved, cancel a ride |

Ride page `/rides/[id]`: details, **Share**, Request to join / Offer to drive, host's Accept/Decline, Cancel, public questions, **Report this ride**, and the link to the group chat. A shared ride link sends signed-out visitors to sign in, then straight back to that ride.

### Trust and safety

- **Denison-only accounts**, enforced by a database trigger.
- **Reports:** any ride or chat can be reported (reason + optional details). Reports are private: the reporter and admins can read them, nobody else. Each new report emails the admin inbox.
- **Admins** live in the `admins` table, which the app can't write to. They can resolve reports and cancel any ride.
- **Guidelines** at `/safety` cover what the app does, habits before riding, rules for drivers and riders, what isn't allowed, and what happens after a report. New accounts agree to them at sign-up.
- **Not built yet:** blocking a user, removing an account from the admin page, background or licence checks.

## 5. Mobile app plan

The fastest path to "an app on students' phones" reuses this exact website. No rewrite needed until there's a reason.

### Phase 1: Installable web app ✅ (done)
- The site is a Progressive Web App: `src/app/manifest.ts`, icons in `public/icons/` (made by `node scripts/make-icons.mjs`), red theme colour.
- iPhone: Safari → Share → **Add to Home Screen**. Android/Chrome: **Install app** (the Profile tab shows the right steps for each phone).
- It opens full-screen with its own icon and the bottom tab bar, like a native app.
- Good enough for a pilot with friends and a first campus launch.

### Phase 2: App Store and Google Play (when there are real users)
Wrap the live site in a native shell with **Capacitor** (by Ionic):
1. `npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android`, then `npx cap init "Big Red Rides" edu.denison.bigredrides`.
2. Point the shell at the live site (`server.url: "https://big-red-rides.vercel.app"` in `capacitor.config.ts`), so every Vercel deploy updates the app too.
3. Add **push notifications** (`@capacitor/push-notifications`, Firebase Cloud Messaging + Apple Push). Native features like this matter: Apple rejects apps that are only a website in a frame.
4. Accounts needed: Apple Developer Program ($99/year) and Google Play Console ($25 once). Building the iPhone version needs a Mac, or a cloud build service.
5. Before submitting: a privacy policy page, an in-app way to delete your account, and a way to report users (both stores require these for apps with user content).

### Phase 3: Fully native (only if needed)
If the app outgrows a web shell (offline use, maps, heavy animation), rebuild the screens in **Expo (React Native)**. The Supabase database, security rules, and most TypeScript logic in `src/lib/` carry over unchanged; only the UI is rewritten.

### Also before a real launch
- Swap the prototype password login for **Denison SSO + Duo** (see "Switching to Denison single sign-on").
- Get Denison's OK to use the name and colours, or rebrand. The site currently says "A student project. Not an official Denison University service."

## 6. Custom domain: bigredrides.app (live since Dec 1, 2026)

Checked on Nov 17, 2026: `bigredrides.com` is taken; `bigredrides.app`, `bigredrides.co`, `bigredride.com`, `rideoffthehill.com` and `granvillerides.com` were available.

1. **Buy it** in Vercel (Project → Settings → Domains → Buy), so DNS and HTTPS are set up automatically. `.app` domains require HTTPS, which Vercel provides.
2. **Point the app at it:** in Vercel → Settings → Environment Variables add `NEXT_PUBLIC_SITE_URL=https://bigredrides.app` (used for link previews), then redeploy.
3. **Supabase → Authentication → URL Configuration:** set Site URL to `https://bigredrides.app` and add `https://bigredrides.app/auth/callback` to Redirect URLs. Keep the old `vercel.app` entries until the switch is done.
4. **Optional, better email:** with your own domain, a sender like Resend (free tier) can send from `noreply@bigredrides.app` instead of the Gmail account, which lands in inboxes more reliably.

## 7. Legal and liability

- `/terms`, `/privacy` and `/safety` are public. New accounts must tick "I'm 18 or older and agree to the Terms and Privacy Policy"; the profile stores `terms_accepted_at` and `terms_version` (migration `0005`).
- The site says on the login screen, Profile, How it works, Test it out and every legal page that Big Red Rides is independent of Denison University, and that the password should not be the Denison one.
- **These terms were written without a lawyer.** They reduce risk but can't remove all liability (for example, courts may not enforce a release against gross negligence). Before a real launch: have a lawyer review them, and consider forming an LLC (Ohio filing fee is $99) so the app isn't run by you personally.

### Keeping the free database awake

Supabase's free plan pauses a project after about a week with no activity. A Vercel Cron Job (`vercel.json`) calls `/api/keepalive` once a day at 13:00 UTC; it makes one tiny read so the project never counts as idle. If the project ever does pause, resume it from the Supabase dashboard (free), or upgrade to Supabase Pro to remove pausing entirely.
