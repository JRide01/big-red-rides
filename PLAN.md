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
- [ ] Report a user/post button and a basic admin view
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
2. **SQL Editor** → paste and run `supabase/migrations/0001_init.sql`.
3. **Project Settings → API** → copy the URL and anon key into `.env.local` (start from `.env.example`). Restart `npm run dev`.
4. **Authentication → Sign In / Providers → Email**: keep Email enabled. You can turn off "Confirm email", since the code itself proves the student owns the address.
5. **Authentication → Emails → Magic Link** template: add the code so students can type it, for example:
   ```html
   <h2>Your Big Red Rides code</h2>
   <p>Enter this code: <strong>{{ .Token }}</strong></p>
   <p>Or tap to sign in: <a href="{{ .ConfirmationURL }}">Sign in</a></p>
   ```
   Do the same for the **Confirm signup** template (used for a student's first sign-in).
6. **Authentication → URL Configuration**: set Site URL to `http://localhost:3000` for now, and add `http://localhost:3000/auth/callback` to Redirect URLs. Add your Vercel URL to both when you deploy.
7. **Before launch:** Supabase's built-in email sender only allows a few emails per hour. Connect a real sender (Resend, Postmark, etc.) under **Authentication → Emails → SMTP Settings**.

### How login works

- `src/app/login/page.tsx`: the student enters an email. If it doesn't end in `@denison.edu` it's rejected right there. Otherwise Supabase emails a 6-digit code, the student types it in, and they're signed in.
- `src/app/auth/callback/route.ts`: handles tapping the link in the email instead of typing the code.
- `src/middleware.ts`: every page except `/login` and `/auth/*` requires a signed-in user.
- `src/app/onboarding/page.tsx`: on a first sign-in, the student picks a name and class year.
- The database trigger in the migration is the real gatekeeper: even a hand-crafted request with a non-Denison email can't create an account.
