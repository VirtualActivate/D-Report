# Daily report hub — setup guide

This is a working Next.js + Supabase app: real database, real URL, works from any
device (your laptop, the timekeeper's phone) and stays in sync because everyone
is reading/writing the same database.

No login is set up — anyone with the URL can use it. Keep the link private.

## What you're setting up

1. A free Supabase project (the database)
2. This code deployed to Vercel (free hosting, gives you the URL)
3. An Anthropic API key (only needed for the "Upload PDF / drawing" feature on
   Masters > Space master — everything else works without it)

Takes about 15 minutes the first time.

## Step 1 — Create your Supabase project

1. Go to https://supabase.com and sign up (free tier is enough for this).
2. Click "New project". Pick any name (e.g. "construct-iq-daily-report"),
   set a database password (save it somewhere), pick the region closest to
   Dubai (e.g. Mumbai or Singapore), and create the project. Takes ~2 minutes
   to provision.
3. Once it's ready, go to the **SQL Editor** tab in the left sidebar.
4. Click "New query", paste in the entire contents of `sql/schema.sql` from
   this project, and click "Run". This creates all the tables, adds your
   4 projects plus the Mirdif subcontractor list, and includes the grants
   needed for the app to actually read/write them (see note below — newer
   Supabase projects need this explicitly).
5. Go to **Project Settings > API** (gear icon, bottom of left sidebar).
   You need two values from this page:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - A client-side key. Supabase is in the middle of migrating to a new key
     format, so depending on when you created your project you'll see one
     of two things:
     - **New format**: an **API Keys** tab with a **Publishable key**
       starting with `sb_publishable_...` — use that.
     - **Legacy format**: a **Project API keys** section with an
       **anon / public** key (a long string starting with `eyJ...`) — use
       that, and avoid the **service_role** key further down (never use
       that one here, it bypasses all security).
   - Either format works for this app — paste whichever one you have into
     `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Step 4. The variable name doesn't
     need to change even if your key is the new format.

Keep this tab open, you'll paste these into Vercel in step 3.

## Step 2 — Get an Anthropic API key (optional, only for PDF upload)

This is only needed if you want to use "Upload PDF / drawing" to auto-fill
the Space Master from a building layout drawing. If you'd rather just type
rows manually or import from Excel, skip this step — everything else in the
app works without it.

1. Go to https://console.anthropic.com and sign up / log in.
2. Go to **Settings > API Keys**, click **Create Key**, and copy the value
   (starts with `sk-ant-`). This is a pay-as-you-go key — extracting one
   drawing typically costs a small fraction of a cent to a few cents
   depending on page count.

## Step 3 — Push this code to GitHub

Vercel deploys from a GitHub repository. If you don't already have this code
in a repo:

1. Go to https://github.com/new, create a new repository (can be private).
2. On your computer, in this project folder, run:
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-new-repo-url>
   git push -u origin main
   ```

## Step 4 — Deploy to Vercel

1. Go to https://vercel.com and sign up (free tier is enough), ideally using
   "Continue with GitHub" so it can see your repos.
2. Click "Add New... > Project", select the repository you just pushed.
3. Before clicking Deploy, expand **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` → paste your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → paste your Supabase anon public key
   - `ANTHROPIC_API_KEY` → paste your Anthropic key (skip this one if you
     skipped Step 2 — PDF upload just won't work, nothing else breaks)
4. Click **Deploy**. Takes about a minute.
5. You'll get a URL like `https://construct-iq-daily-report.vercel.app`.
   That's the link you share with the timekeeper.

## Using it day to day

- Open the URL on any device — phone, laptop, tablet. No app install needed.
- First time: go to **Masters > Space master** to set up each project's
  building breakdown. Four ways to do this:
  - **Upload PDF / drawing** — upload a layout drawing or unit schedule PDF.
    Claude reads it and proposes Site Area / Level / Zone / Space ID rows,
    which you then review, fix, and confirm before anything is saved. Nothing
    is written to the database until you click Confirm.
  - **Import Excel** — upload an .xlsx with the same 4 columns (header names
    are flexible — "Unit No" / "Apartment" are also recognized for Space ID).
    Goes through the same review-and-confirm screen.
  - **Download Excel template** — a blank starter file with the right
    headers and a few example rows, if you'd rather fill it in offline first.
  - **Export current list to Excel** — downloads whatever is currently saved
    for that project, useful for sharing with site staff or backing up.
  - Or just type rows one at a time in the form at the bottom, like before.
  Also add your foremen here.
- The timekeeper uses **Daily entry** every day.
- You check **Dashboard** for progress, including a floor-plan-style visual
  per trade.
- You check **Productivity** to compare HHM in-house vs each subcontractor,
  normalized by man-days, with rule-based findings highlighting who's ahead.
- The **Procurement hub** is where materials planning lives:
  - **Material rates** — a general baseline (quantity per apartment type),
    filled in manually or via Excel import. Works from day one even before
    detailed takeoff is done.
  - **Material takeoff** — the real, per-space estimated quantity, entered
    by the estimation team at the start of each project. Download a template
    pre-filled with every space from that project's Space Master, split
    into separate tabs per discipline (Electrical / Plumbing / Mechanical /
    Fire / Other) so each estimator only works on their own tab. Where a
    space has a takeoff entry, it overrides the general rate for that space.
  - **Site stock** — a log of stock received/issued per material. Current
    stock is the running total; the Forecast nets this off against demand
    so it tells you the real shortfall, and flags materials already fully
    covered by what's on site.
  - **Forecast** — combines all of the above: remaining demand, current
    stock, real shortfall, consumption pace (from Daily Entry completions),
    and a projected need-by date. If a trade's manpower has surged (today
    vs. its 30-day average, by more than 25%), the need-by date is pulled
    forward and flagged clearly — this same alert also appears as a summary
    on the main Dashboard so PMs and the director see it without having to
    open Procurement separately.
- The **Dashboard** shows a red banner if any project has no daily entry
  logged yet today, once it's past 10:00 (Asia/Dubai time). It lists which
  projects are late and who their PM/Director contact is (set these in
  Masters > Projects). This is currently a portal-only alert — see
  "Email alerts" below for how to turn on actual emails later.
- You check **Overlaps** periodically to catch any apartment + trade that
  has been logged by more than one company, at any point in time, even
  months apart. This deliberately also surfaces normal handovers (Crew A did
  First Fix, Crew B legitimately did Second Fix later) alongside genuine
  duplicate or conflicting assignments — it's a "worth a look" list, not an
  accusation. Review each row before acting on it.

Everyone sees the same live data because it's all stored in Supabase, not on
any one device.

## If you want to make a change to the app later

Edit the code, commit, and push to GitHub (`git add . && git commit -m "..."
&& git push`). Vercel automatically redeploys within a minute or two — no
manual redeploy step needed.

## Local development (optional, only if you want to test changes on your
   computer before pushing)

```
npm install
cp .env.example .env.local
# edit .env.local and fill in your real Supabase URL and anon key
npm run dev
```
Then open http://localhost:3000

## A note on `npm audit`

Running `npm audit` will show one moderate-severity warning about a `postcss`
version bundled inside Next.js itself (a build-time-only XSS advisory in
PostCSS's CSS output, not exploitable at runtime). This is a known, currently
unfixed issue inside Next.js's own dependency tree — not something this
project can resolve from its own `package.json`.

**Do not run `npm audit fix --force`** — it will downgrade Next.js to an old
2020-era release (9.3.3) and break the app. Leave this one warning as-is;
it will resolve itself the next time Next.js ships a patch that updates its
internal postcss dependency.

## Limits on the PDF upload feature

Vercel's free (Hobby) tier caps any single request at 60 seconds and 4.5MB,
regardless of any setting in this code — that's a hosting platform limit,
not something adjustable here. In practice:
- PDFs over roughly 4MB will be rejected with a clear message asking you to
  use Excel import instead, or export a smaller/fewer-page version of the
  drawing.
- Very large or many-page PDFs may also hit the 60-second processing window.
  If that happens, split the drawing into smaller PDFs (e.g. one per floor)
  and upload each separately — the review screen lets you build up the full
  list across multiple uploads before confirming.
- If you upgrade to Vercel's paid Pro tier later, both limits relax
  significantly with no code changes needed on this end.

## Data quality, attribution, and editing

A few things were added to help keep the numbers trustworthy and let
mistakes get fixed without deleting and re-typing entries:

- **"Your name" prompt** — the first time anyone uses Daily Entry, Material
  Takeoff, or Site Stock on a given browser/device, it asks for a name and
  remembers it (stored locally on that device, not a real login). Every
  entry, takeoff row, and stock movement gets stamped with who said they
  entered it. This is self-reported, not verified — there's still no
  login — but it gives you a visible trail to ask "hey, did you mean to
  log 0 manpower here?" rather than no trail at all.
- **Inline editing on Daily Entry** — click "Edit" on any of today's logged
  rows to change Stage, Manpower, or Completed status without deleting and
  re-adding it. Edits stamp `updated_by` and `updated_at`, shown under the
  entry as "edited by ...".
- **Data quality panel on the Dashboard** — appears automatically when
  there's something worth checking: a trade that hasn't had a Daily Entry
  in 7+ days (stale productivity/material pace data), spaces in Space
  Master with no Unit Type set (silently excluded from the Materials
  forecast), entries logged with 0 manpower in the last 14 days (usually a
  typo, distorts productivity rates), or a project with no foremen or no
  subcontractors configured at all. None of these block you from using the
  app — they're flagged so a number that looks off has an explanation
  before you act on it.

## Turning on email alerts (when you're ready)

Right now, the missing-report check only shows as a banner inside the
Dashboard — nobody gets emailed yet. The check itself (`findMissingReports`
in `lib/constants.js`) is already built and already used by both the
Dashboard and a ready-to-go API route at `app/api/check-missing-reports`,
so turning on email is a small, contained addition rather than a rebuild:

1. **Set PM and Director emails per project.** Go to Masters > Projects,
   click "Edit contacts" on each project, and fill in the PM email and
   Director email. These are already saved even though no email is sent
   yet — the Dashboard banner shows them so you can confirm they're right.

2. **Sign up for Resend** (resend.com, free tier covers this easily) and
   verify a sending domain or use their default onboarding domain for
   testing. Get an API key from their dashboard.

3. **Add the Resend package and API key:**
   ```
   npm install resend
   ```
   Add `RESEND_API_KEY` to Vercel's Environment Variables.

4. **Fill in the TODO in `app/api/check-missing-reports/route.js`** — there's
   a clearly marked spot where, for each missing project, you call Resend's
   `send()` with the PM and Director emails as recipients. The route already
   has the list of missing projects with their emails ready to use.

5. **Schedule it with Vercel Cron.** Add a `vercel.json` file in the project
   root:
   ```json
   {
     "crons": [
       { "path": "/api/check-missing-reports", "schedule": "5 6 * * *" }
     ]
   }
   ```
   `5 6 * * *` means 06:05 UTC every day, which is 10:05 Asia/Dubai — a
   5-minute buffer past the 10:00 deadline. Vercel Cron is included free on
   the Hobby plan for daily-frequency jobs.

6. **Optional but recommended: set a `CRON_SECRET`** environment variable in
   Vercel. The route already checks for this — if set, only requests with
   the matching `Authorization: Bearer <secret>` header are allowed, so
   nobody else can trigger the check by guessing the URL. Vercel Cron
   automatically sends this header if you set the same value as your
   project's `CRON_SECRET`.

## A note on Supabase's table exposure default (important if creating a new project now)

Supabase changed how new projects work, starting around April 2026: tables
in the `public` schema are no longer automatically reachable through the
Data API (the layer `supabase-js` — what this app uses — actually talks
to) unless explicitly granted. This is separate from Row Level Security;
RLS controls *which rows* a role can see, this controls whether a role can
reach the table *at all*.

`sql/schema.sql` already includes the explicit grant this needs
(`grant select, insert, update, delete on all tables in schema public...`)
so running the full script as instructed above handles this automatically
— you don't need to do anything extra. This note is here so that if you
ever see a `permission denied for table ...` error, you know what it means
and that re-running the grant statement near the bottom of `schema.sql`
will fix it.

If you'd rather handle this at the Supabase project level instead: when
creating a new project, there's an "Automatically expose new tables"
checkbox — leaving it checked restores the old default (every table
exposed automatically) and makes the explicit grants in this schema
redundant, though harmless either way.

## A note on Supabase's new API key format

Supabase is retiring its old `anon` / `service_role` JWT-style keys in
favor of new `sb_publishable_...` / `sb_secret_...` keys, fully removing
legacy key support by the end of 2026. This project's setup (manually
pasting your key into Vercel's Environment Variables, as described above)
works fine with either format — no code change needed either way.

If you instead use Vercel's official Supabase marketplace integration
(which auto-syncs keys instead of you pasting them manually), be aware:
people have reported that if you later rotate or disable your legacy keys
on the Supabase side, the Vercel integration doesn't always auto-update to
the new key — it can keep serving the old, now-disabled key, breaking the
app with auth errors until you manually re-sync. Pasting the key directly
yourself, as this guide has you do, avoids that failure mode — you just
need to remember to manually update it in Vercel if you ever rotate keys
later.

## Notes on the no-login setup

Since there's no login screen, treat the Vercel URL like a shared document
link — anyone who has it can view and edit all data across all 4 projects.
If you ever want to add a simple password gate or real per-user logins,
that's a contained addition (Supabase has built-in auth) and doesn't require
rebuilding anything else in this app.
