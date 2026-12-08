# OneAPI Hub

**All AI. One Workspace. One API.**

OneAPI Hub is being built as a secure workspace for connecting AI providers,
discovering supported models, and using a unified API. The current app includes
Supabase authentication, an encrypted OpenAI BYOK connection, provider-backed
model discovery, and explicit-consent streaming text chat. The broader
multi-provider catalogue, persistent workspace, public OneAPI API, and
additional product phases remain incomplete.

## Requirements

- Node.js 20.9 or newer (Node.js 24 is used in CI)
- npm
- A Supabase project for account creation and authentication

## Local development

```bash
npm ci
cp .env.example .env.local
```

Set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SITE_URL` in
`.env.local`. Generate a 32-byte provider encryption key with
`openssl rand -base64 32`, then set `PROVIDER_ENCRYPTION_KEYS` to
`{"1":"<generated-base64-key>"}` and `PROVIDER_ENCRYPTION_KEY_VERSION=1`.
Keep these values server-side; do not rename them with a `NEXT_PUBLIC_`
prefix. Never put a Supabase service-role key or provider API key in a
browser-exposed variable. Apply every SQL migration in
`supabase/migrations/` to the project and allow `/auth/callback` as an Auth
redirect URL in Supabase.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase
configuration, the overview remains available and account actions report that
setup is required.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

On Linux, install Chromium's system libraries as well:

```bash
npx playwright install --with-deps chromium
```

## Current scope

- Implemented: responsive foundation overview with recent account-owned
  provider request metadata, Supabase SSR client and session
  refresh, sign-up/sign-in/password-recovery actions, email confirmation
  callback, verified-session account settings, profile display-name updates,
  sign-out, an RLS-protected profile schema, one encrypted/validated OpenAI
  BYOK connection, account-scoped model discovery, and explicit-consent
  streaming chat with basic request throttling. The overview displays only
  the five latest safe request records for the signed-in user.
- Not implemented: conversation persistence, additional providers, verified
  free/paid metadata, OneAPI developer keys/public gateway, images/audio,
  files, billing, teams, or admin tools.

See [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) for phase status and
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for environment and deployment notes.
