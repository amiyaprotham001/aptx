# OneAPI Hub

**All AI. One Workspace. One API.**

OneAPI Hub is being built as a secure workspace for connecting AI providers,
discovering supported models, and using a unified API. This repository is in
the foundation phase: the Next.js application shell, Supabase auth wiring, and
initial profile migration are present. Provider connections, AI requests, and
the public API are not implemented yet.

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
`.env.local`. The app reads these server-side at request time; do not rename
them with a `NEXT_PUBLIC_` prefix. Never put a Supabase service-role key or
provider API key in a browser-exposed variable. Apply the SQL migration in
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

- Implemented: responsive foundation overview, Supabase SSR client and session
  refresh, sign-up/sign-in/password-recovery actions, email confirmation
  callback, verified-session account settings, profile display-name updates,
  sign-out, and an RLS-protected profile schema.
- Not implemented: provider/BYOK management, model catalogue, AI chat, API
  keys, public gateway, metering, billing, teams, or admin tools.

See [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) for phase status and
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for environment and deployment notes.
