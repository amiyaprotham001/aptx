# Deployment and environment

## Local

1. Install Node.js 20.9+ and npm.
2. Run `npm ci`.
3. Copy `.env.example` to `.env.local`.
4. Create/configure a Supabase project and set its URL and publishable key.
   Set `SITE_URL` to the exact local app origin. Generate an encryption key
   using `openssl rand -base64 32`, then place it in the server-only
   `PROVIDER_ENCRYPTION_KEYS` keyring as version `1`.
5. Apply every SQL migration, in timestamp order, and add
   `http://localhost:3000/auth/callback` to the Supabase Auth redirect allow
   list.
6. Run `npm run dev`.

The root overview can be viewed without credentials. Authentication is
unavailable until valid Supabase configuration is present.

## Environment variables

| Name | Required for | Exposure |
| --- | --- | --- |
| `SITE_URL` | Email-confirmation and password-recovery callback destination | Server-side app origin; restrict redirects to the site origin. |
| `DEV_SERVER_ACTION_ALLOWED_ORIGINS` | Development proxy whose `Origin` and `x-forwarded-host` differ | Optional comma-separated exact `Origin` hosts used only by `next dev`; include the port. |
| `SERVER_ACTION_ALLOWED_ORIGINS` | Production proxy whose `Origin` and `x-forwarded-host` differ | Optional comma-separated exact `Origin` hosts used by production builds; include the port and trust only origins you control. |
| `SUPABASE_URL` | Supabase Auth/database access | Server-side project URL. |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase client | Server-side publishable key; protect data with RLS. |
| `PROVIDER_ENCRYPTION_KEY_VERSION` | Version used for newly saved provider keys | Server-only positive integer; initially `1`. |
| `PROVIDER_ENCRYPTION_KEYS` | Authenticated encryption keyring for BYOK credentials | Server-only JSON map of key-version numbers to base64-encoded 32-byte keys. |

These server-only values are read at request time, so they can be supplied by
the runtime environment without rebuilding the application. Do not expose
them through `NEXT_PUBLIC_` variables. Never put a Supabase secret/service-role
key, LiteLLM master key, or provider credential in a browser-exposed variable.
No production deployment or paid resource is configured by this repository.

If Next.js reports that the origin does not match `x-forwarded-host`, compare
the request `Origin` with the forwarded host. In development, set
`DEV_SERVER_ACTION_ALLOWED_ORIGINS`; in production builds, set
`SERVER_ACTION_ALLOWED_ORIGINS` to the exact host from `Origin` (not the
proxy's host), and restart/rebuild Next.js. Avoid broad wildcard entries. Add
a development tunnel to the separate `allowedDevOrigins` setting only if
Next.js blocks development assets from that hostname.

Back up the encryption keyring in the deployment secret manager. Losing every
key version makes stored provider connections unrecoverable. For rotation,
add a new version while retaining old versions for decryption, set the current
version to the new key, and re-encrypt stored connections before retiring old
keys. The app does not yet include a bulk rotation operation.

The current provider integration supports one OpenAI connection per user.
OpenAI model IDs are discovered from that user's provider account; price and
free-tier data are unknown, and the model list does not guarantee support for
chat completions. OpenAI-backed operations are session-authenticated, limited
to five requests per user per minute, require per-chat billing confirmation,
cap generated output at 4,096 tokens, and do not persist conversation content.

## Production

Production hosting, Supabase provisioning, secrets management, database
backups, and DNS are not configured. Do not deploy or create paid resources
without explicit owner approval. Before deployment, configure an HTTPS site
origin and matching Auth redirect allow list, apply migrations to a reviewed
database, and complete the security and RLS checks.
