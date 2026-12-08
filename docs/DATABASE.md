# Database and data governance

## Initial schema

`supabase/migrations/20261208000000_create_profiles.sql` creates:

- `public.profiles`: one row per `auth.users` account; primary key and
  cascading foreign key are the Auth user UUID. It has optional display name,
  a `user`/`admin` role, and creation/update timestamps.

An Auth trigger creates a profile from optional display-name metadata. The
function is `SECURITY DEFINER` with an empty `search_path`, and execute
privileges are revoked from public client roles. Authenticated users can read
their own profile and update only `display_name`; column grants prevent
client-side role changes. The table has RLS enabled, with no `anon` access.

## Applying and testing

Apply migrations to a fresh Supabase project using the Supabase CLI or the SQL
editor during development. Keep the migration in version control; dashboard
edits alone are not a schema source of truth. The migration and profile RLS
policies were applied and exercised in a temporary PostgreSQL 17 container
using minimal `auth.users`/`auth.uid()` fixtures. This is not a substitute for
testing with the Supabase stack; that check remains before Phase 1 is complete.

## Planned data

Future tenant-owned tables (provider connections, projects, conversations,
messages, OneAPI keys, usage events, and files) require ownership foreign keys,
indexes, retention behavior, and deny-by-default RLS policies before feature
implementation. Store encrypted credential material only with an explicitly
designed key-management boundary; never put raw provider keys in logs or
browser-readable columns.
