# Architecture

## Current system

```text
Browser
  └── Next.js App Router (React Server Components by default)
      ├── Pages and accessible responsive UI
      ├── Server Actions: validated Supabase Auth operations
      ├── Protected account page/actions: verified claims + caller-owned profile
      ├── Route Handler: Supabase email-confirmation callback
      ├── Proxy: refresh and verify Supabase session claims on auth/account routes
      └── Supabase SSR client (publishable key + request cookies)
            └── Supabase Auth / PostgreSQL with RLS
```

This repository uses one root-level Next.js application. Supabase is an
external managed dependency and is optional for viewing the unconfigured
foundation preview. No privileged Supabase client, provider adapter, or
gateway is present yet.

## Decisions

- Next.js App Router and TypeScript provide the single full-stack application
  required by the product specification.
- Supabase SSR uses `@supabase/ssr`, request-scoped server clients, and Next.js
  16 `proxy.ts` session refresh. Auth operations do not trust browser-supplied
  user identifiers.
- Database schema changes are versioned SQL migrations. The initial `profiles`
  table uses deny-by-default RLS and does not grant users the ability to change
  their own role.
- Tailwind CSS is installed, with a small project-specific CSS design system
  for the initial shell. shadcn/ui and React Hook Form are not added until
  needed; no generated component framework is justified for this slice.
- Provider integrations and LiteLLM are deferred until provider-specific
  credentials, capabilities, routing policy, and tests are designed.

## Planned request path

The future public API must authenticate a OneAPI key, resolve its owner,
project and scopes server-side, enforce budgets/rate limits and paid-consent
policy, then call a compatible internal gateway or provider adapter. A
provider or endpoint must not be advertised as supported until its real path
and failure behavior are tested.

## Current boundaries

The overview is public. `/account` verifies a signed-in user and reads/updates
only that user's profile through Supabase RLS. Every future private
route/action must verify claims/ownership server-side and rely on RLS as a
second boundary. Do not treat Proxy route matching as authorization.
