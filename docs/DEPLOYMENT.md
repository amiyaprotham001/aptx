# Deployment and environment

## Local

1. Install Node.js 20.9+ and npm.
2. Run `npm ci`.
3. Copy `.env.example` to `.env.local`.
4. Create/configure a Supabase project and set its URL and publishable key.
   Set `SITE_URL` to the exact local app origin.
5. Apply the SQL migration and add
   `http://localhost:3000/auth/callback` to the Supabase Auth redirect allow
   list.
6. Run `npm run dev`.

The root overview can be viewed without credentials. Authentication is
unavailable until valid Supabase configuration is present.

## Environment variables

| Name | Required for | Exposure |
| --- | --- | --- |
| `SITE_URL` | Email-confirmation and password-recovery callback destination | Server-side app origin; restrict redirects to the site origin. |
| `SUPABASE_URL` | Supabase Auth/database access | Server-side project URL. |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase client | Server-side publishable key; protect data with RLS. |

These server-only values are read at request time, so they can be supplied by
the runtime environment without rebuilding the application. Do not expose
them through `NEXT_PUBLIC_` variables. Never put a Supabase secret/service-role
key, LiteLLM master key, or provider credential in a browser-exposed variable.
No production deployment or paid resource is configured by this repository.

## Production

Production hosting, Supabase provisioning, secrets management, database
backups, and DNS are not configured. Do not deploy or create paid resources
without explicit owner approval. Before deployment, configure an HTTPS site
origin and matching Auth redirect allow list, apply migrations to a reviewed
database, and complete the security and RLS checks.
