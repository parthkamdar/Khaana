# Broken / superseded migration fragments

## `20240523000001_invites_public_access.sql`
Archived from `supabase/migrations/` on the V2 pivot. It runs
`CREATE POLICY "invites_public_token" ON invites ...` but nothing in the V2
migration set creates the `invites` table, so `supabase db push` against the
fresh project fails on this file. It also contains a bare `SELECT * FROM
pg_policies` debugging statement — it was never a real migration.

**Still needed for retained auth:** the signup wizard, `/invite/[token]`, and
`check_email_exists()` all depend on an `invites` table. A proper
`invites` CREATE migration (with the public-by-token RLS policy) must be
authored before those flows work on the new Supabase project. The V1 shape is
in `../Migrations/migrationScript.sql` and `docs/_v1-archive/schema.md`.

`20240523000000_check_email_exists.sql` was kept in `supabase/migrations/` —
it's a valid `CREATE OR REPLACE FUNCTION` (Postgres doesn't validate the body
at creation time) and the retained auth code calls it.
