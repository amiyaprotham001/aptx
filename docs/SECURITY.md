# Security

## Current controls

- Supabase configuration uses only the project URL and publishable key. No
  service-role key or provider secret is used in this application.
- Auth inputs are validated in server actions with Zod; errors shown to users
  do not include raw Supabase error details.
- Auth cookies are handled through `@supabase/ssr`; `proxy.ts` refreshes and
  verifies claims on auth/account routes with `getClaims()`.
- The profile table has RLS. Authenticated users can read their own profile
  and update only the display-name column; browser clients cannot assign roles.
- The account page and profile action derive the user ID from verified claims,
  never from a submitted form value. The account route redirects unauthenticated
  requests to sign-in.
- `.env*` is ignored and `.env.example` contains placeholders only.

## Current limitations and release checklist

- No application-level rate limits exist yet. Configure Supabase Auth limits
  and add server-side limits before exposing expensive API operations.
- Migration and profile-policy behavior passed a temporary PostgreSQL fixture
  test, but has not been run against a local or live Supabase stack here.
- No provider secret encryption, OneAPI key lifecycle, gateway, upload
  processing, audit log, or production headers/CSP policy exists yet.
- Before release, test anonymous access, cross-user access, role escalation,
  auth confirmation, password recovery, account deletion, and cookie/session
  behavior in an isolated Supabase project.
- Review dependency advisories, deployment headers, redirect allow lists,
  data retention, and external-service permissions before production use.

Do not treat UI state or Proxy matching as authorization. Every future
sensitive operation must verify identity, ownership, permissions, budgets, and
capability compatibility server-side.
