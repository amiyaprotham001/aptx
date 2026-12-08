# Testing

## Commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit tests cover auth schemas, encryption, provider response validation, and
safe recent-activity metadata/status parsing.
Playwright runs Chromium smoke checks against the overview, account forms,
unauthenticated account-route protection, runtime Supabase configuration, and
mobile layout, including the signed-out recent-activity state.
The browser server receives test-only `.invalid` Supabase settings after the
build, so the production test verifies request-time configuration without
contacting an external project. Locally it starts the Next.js development
server; CI builds the app first and runs the production server. On Linux, use
`npx playwright install --with-deps chromium` to install browser and system
dependencies; CI does this automatically.

## Not yet covered

Both migrations were applied to a temporary PostgreSQL 17 database with
minimal Auth fixtures. Provider ownership isolation, encrypted-column access
denial, owner-scoped secret retrieval, and the per-user request limiter were
verified. This does not substitute for the Supabase stack. No Supabase project
or OpenAI test credential is configured; adapter tests stub network responses
and do not claim a live connection. Auth/provider E2E, real streaming,
OneAPI-key lifecycle, cross-user app integration, Free/Paid routing, usage
metering, and uploads still need integration tests. Never replace unavailable
external integration tests with fake success responses.
