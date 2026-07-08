import { createClient } from '@supabase/supabase-js';
import { findMissingReports } from '../../../lib/constants';

export const runtime = 'nodejs';
export const maxDuration = 30;

// This route is designed to be called once a day by a Vercel Cron Job,
// after the 10:00 Dubai-time deadline (e.g. scheduled for 06:05 UTC =
// 10:05 Dubai, with a small buffer past the deadline). It currently only
// reports which projects are missing today's report, as JSON — it does
// NOT send any email yet.
//
// To wire up email sending later (e.g. with Resend):
// 1. npm install resend
// 2. Add RESEND_API_KEY to Vercel env vars
// 3. In the loop below, where the TODO comment is, call Resend's send()
//    for each project's pm_email and director_email
// 4. Add a vercel.json with a "crons" entry pointing at this route on a
//    daily schedule
//
// Because findMissingReports() is the same function the Dashboard banner
// uses, the email logic and the portal alert will always agree on which
// projects are actually late — there's no separate rule to keep in sync.

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Prefer a service-role key if one is set (bypasses RLS for a trusted
  // server-side job); falls back to the anon key, which works fine here
  // since this project currently runs with RLS disabled on all tables.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET(request) {
  // Optional shared-secret check so this endpoint can't be triggered by
  // anyone who finds the URL. Only enforced if CRON_SECRET is set.
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const supabase = getServiceClient();
  if (!supabase) {
    return Response.json({ error: 'Supabase environment variables are not configured.' }, { status: 500 });
  }

  const [{ data: projects, error: projError }, { data: entries, error: entError }] = await Promise.all([
    supabase.from('projects').select('*'),
    supabase.from('entries').select('project_id, entry_date'),
  ]);

  if (projError || entError) {
    return Response.json({ error: (projError || entError).message }, { status: 500 });
  }

  const missing = findMissingReports(projects || [], entries || []);

  const result = {
    checkedAt: new Date().toISOString(),
    missingCount: missing.length,
    missingProjects: missing.map((p) => ({
      id: p.id,
      name: p.name,
      pmEmail: p.pm_email || null,
      directorEmail: p.director_email || null,
    })),
    emailSent: false,
    note: 'Email sending is not yet enabled. This is a dry-run check only — see comments in this route for how to enable it.',
  };

  // TODO once email is enabled: loop over missing, send via Resend to
  // each project's pm_email and director_email, then set emailSent: true
  // and include per-recipient send results in the response.

  return Response.json(result);
}
