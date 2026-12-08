# Security

## Current controls

- Supabase configuration uses only the project URL and publishable key. No
  service-role key is used in this application.
- Auth inputs are validated in server actions with Zod; errors shown to users
  do not include raw Supabase error details.
- Auth cookies are handled through `@supabase/ssr`; `proxy.ts` refreshes and
  verifies claims on auth/account routes with `getClaims()`.
- The profile table has RLS. Authenticated users can read their own profile
  and update only the display-name column; browser clients cannot assign roles.
- The overview reads only the granted request-metadata columns from
  `ai_request_events`; its RLS policy restricts rows to the authenticated
  caller. Prompts, responses, credentials, and another user's records are not
  returned to the dashboard.
- The account page and profile action derive the user ID from verified claims,
  never from a submitted form value. The account route redirects unauthenticated
  requests to sign-in.
- OpenAI keys are validated server-side, encrypted with Node.js
  AES-256-GCM using a random 96-bit nonce and a server-only versioned keyring,
  with user/provider identity bound as authenticated additional data, and
  never returned to the browser. The keyring must be backed up securely.
- The database grants authenticated users access only to non-secret provider
  metadata. An owner-bound RPC returns their own ciphertext; decryption remains
  server-only. Other users and admins do not receive provider key plaintext.
- Workspace API calls require an authenticated session and same-site `Origin`,
  bound the request body and message count, validate models against the
  provider account, time out upstream calls, and require per-request billing
  confirmation. A database RPC enforces a per-user request-rate limit.
- Request logs omit prompt content and credentials. Upstream error bodies are
  not returned to callers.
- `.env*` is ignored and `.env.example` contains placeholders only.

## Current limitations and release checklist

- Authentication rate limiting still depends on Supabase Auth configuration.
- AI request limiting is five starts per user per minute; no daily budget,
  provider spend cap, or platform billing guard exists. The billing checkbox
  is explicit consent to call the selected provider, not a price guarantee.
- The app has no automated encryption-key rotation operation. Retain prior
  key versions during rotation and re-encrypt credentials before retiring
  them. Loss of all key versions makes stored keys unrecoverable.
- Both migrations were applied to a temporary PostgreSQL 17 database with
  minimal Supabase Auth fixtures. Provider RLS isolation, denial of encrypted
  column reads, owner-scoped ciphertext RPC behavior, and the five-per-minute
  limit passed there; a real Supabase stack and Auth integration remain
  untested.
- No OneAPI key lifecycle, public gateway, upload processing, audit log,
  CSP policy, or production deployment is configured.
- Before release, test anonymous access, cross-user access, role escalation,
  auth confirmation, password recovery, account deletion, and cookie/session
  behavior in an isolated Supabase project.
- Review dependency advisories, deployment headers, redirect allow lists,
  data retention, and external-service permissions before production use.

Do not treat UI state or Proxy matching as authorization. Every future
sensitive operation must verify identity, ownership, permissions, budgets, and
capability compatibility server-side.
