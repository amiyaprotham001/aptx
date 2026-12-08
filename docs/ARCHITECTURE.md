# Architecture

## Current system

```text
Browser
  └── Next.js App Router (React Server Components by default)
      ├── Pages and accessible responsive UI
      ├── Overview: latest safe request metadata read under caller-owned RLS
      ├── Server Actions: validated Supabase Auth operations
      ├── Protected account page/actions: verified claims + caller-owned profile
      ├── Provider actions: validate, encrypt, replace, disable, and revoke BYOK
      ├── Workspace routes: provider model discovery and streamed chat
      ├── Route Handler: Supabase email-confirmation callback
      ├── Proxy: refresh and verify Supabase session claims on auth/account routes
      └── Supabase SSR client (publishable key + request cookies)
            ├── Supabase Auth / PostgreSQL with RLS and request-rate RPCs
            └── Server-only AES-256-GCM decryption for caller-owned BYOK
                  └── OpenAI Models and Chat Completions APIs
```

This repository uses one root-level Next.js application. Supabase is an
external managed dependency and is optional for viewing the unconfigured
foundation preview. No service-role client is present. One OpenAI adapter
supports provider model discovery and chat; other providers and a LiteLLM or
public OneAPI gateway are not implemented.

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
- Provider secrets use Node's AES-256-GCM implementation and a versioned
  server-only base64 keyring. The database stores ciphertext and grants
  authenticated users access only to safe metadata; an owner-scoped RPC
  returns ciphertext for server-side decryption. AES-GCM authentication
  additionally binds ciphertext to its owning user and provider.
- OpenAI is called directly for the implemented text-chat slice. Since
  provider model pricing and free-tier metadata are not verified, every
  request requires a paid-usage acknowledgment and there is no fallback.
- LiteLLM remains the intended gateway foundation for the future public API.
  It is not introduced for this BYOK slice: the app can currently make a
  direct, fixed-host OpenAI request without putting user-specific provider
  secrets into a shared gateway configuration.
- Conversation content is kept only in the browser's current page and is not
  persisted. The API is cookie-authenticated workspace functionality, not a
  public OneAPI-key gateway.

## Planned request path

The future public API must authenticate a OneAPI key, resolve its owner,
project and scopes server-side, enforce budgets/rate limits and paid-consent
policy, then call a compatible internal gateway or provider adapter. A
provider or endpoint must not be advertised as supported until its real path
and failure behavior are tested.

## Current boundaries

The overview is public. `/account`, `/providers`, `/workspace`, and workspace
route handlers verify a signed-in user server-side and rely on ownership RLS
as a second boundary. Do not treat Proxy route matching as authorization.
