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

## Provider connections and AI request metadata

`supabase/migrations/20261208180000_add_provider_connections.sql` adds:

- `provider_connections`: one OpenAI connection per Auth user. The API secret
  is stored as AES-256-GCM ciphertext, nonce, authentication tag, and key
  version. The authenticated SQL role can select only non-secret metadata;
  ownership is enforced by RLS. A narrowly scoped `SECURITY DEFINER` function
  returns encrypted bytes only for the caller's own enabled connection. The
  application decrypts only on the server with the deployment keyring.
- `ai_request_events`: per-user request ID, provider/model, response status,
  latency, and timestamp. It intentionally stores neither prompts nor
  credentials. RLS permits users to read only their own event metadata.
- `start_ai_request` / `finish_ai_request`: authenticated, owner-bound
  functions. The start function takes an advisory transaction lock and limits
  each account to five request starts per minute before inserting metadata.

Both tables cascade on Auth user deletion. The event table currently has no
scheduled retention job; records remain until the account is deleted.
Connection replacement, enable/disable, rename, and revoke operations are
server actions with the signed-in user ID derived from verified claims.

## Applying and testing

Apply migrations to a fresh Supabase project in timestamp order using the
Supabase CLI. The provider migration depends on the `public.set_updated_at`
function created by the profile migration. RLS and RPC behavior for the new
schema still require isolated Supabase integration tests; do not mark the
provider phase complete until those tests run against the Supabase stack.
