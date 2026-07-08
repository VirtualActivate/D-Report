-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- It seeds the 4 projects and the 10 Mirdif subcontractors.
--
-- NOTE: this also re-applies "disable row level security" on projects/subcontractors,
-- because the anon key currently gets a 42501 permission-denied error on INSERT into
-- these tables (RLS is enabled on the live database with no INSERT policy for anon,
-- even though sql/schema.sql already says it should be disabled). Re-running these
-- two lines is what actually unblocks both this seed and the app's own inserts.

alter table projects disable row level security;
alter table subcontractors disable row level security;

insert into projects (name, code)
values
  ('Mirdif Al Asayel Avenue', 'MIRDIF'),
  ('RAK Danah Bay - Hotel Tower', 'DANAH-HOTEL'),
  ('RAK Danah Bay - Residential Tower', 'DANAH-RES'),
  ('Jebel Ali Village', 'JAV')
on conflict do nothing;

insert into subcontractors (name, trades, project_ids)
select v.name, v.trades, array[p.id]
from (
  values
    ('GECO', array['Fire']),
    ('Zunaid', array['Plumbing']),
    ('Al Asas', array['Plumbing', 'Electrical']),
    ('Tangasi', array['Plumbing', 'Electrical']),
    ('Voltek', array['Electrical']),
    ('Union Metal', array['Chilled Water']),
    ('Dar Al Hayat', array['Duct']),
    ('RealAst', array['Electrical']),
    ('RAM Technical', array['Electrical']),
    ('Kul Al Waqt', array['Ducting'])
) as v(name, trades)
cross join (select id from projects where code = 'MIRDIF') as p;
