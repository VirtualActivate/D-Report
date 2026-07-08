-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
--
-- Why the frontend doesn't show data that's visible in the Supabase dashboard:
-- Row Level Security (RLS) is currently enabled on these tables with no policy
-- granting the "anon" role access. When you view rows in the Supabase Table
-- Editor / SQL Editor you're using your own logged-in (postgres/service) role,
-- which bypasses RLS entirely — so the rows are genuinely there. But the
-- deployed app only has the public anon key, and for that role:
--   - INSERT is blocked outright (Postgres returns an explicit 42501 error),
--   - SELECT is silently filtered down to zero rows (no error, just empty) —
--     which is exactly why the front end looks like it "isn't listening".
--
-- sql/schema.sql already documents the intent that this internal tool should
-- NOT use RLS. Running this restores that: it disables RLS on every table the
-- app reads/writes, so the anon key can see and save data like it's supposed to.

alter table projects disable row level security;
alter table spaces disable row level security;
alter table foremen disable row level security;
alter table subcontractors disable row level security;
alter table entries disable row level security;
alter table material_rates disable row level security;
alter table material_deliveries disable row level security;
alter table material_takeoff disable row level security;
alter table material_stock_log disable row level security;
alter table benchmark_rates disable row level security;
alter table contractor_rates disable row level security;
