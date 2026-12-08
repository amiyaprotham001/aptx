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

The focused unit tests cover auth input schema boundaries. Playwright runs
Chromium smoke checks against the overview, account forms, unauthenticated
account-route protection, runtime Supabase configuration, and mobile layout.
The browser server receives test-only `.invalid` Supabase settings after the
build, so the production test verifies request-time configuration without
contacting an external project. Locally it starts the Next.js development
server; CI builds the app first and runs the production server. On Linux, use
`npx playwright install --with-deps chromium` to install browser and system
dependencies; CI does this automatically.

## Not yet covered

No Supabase project is configured. The profile migration and ownership policy
were applied and checked with a temporary PostgreSQL 17 database and minimal
Auth fixtures, but actual Supabase migration/RLS integration, live auth,
provider adapter, API-key, streaming, free-versus-paid routing, usage metering,
and upload tests have not run. Add these before declaring the corresponding
phases complete. Never replace unavailable external integration tests with
fake success responses.
