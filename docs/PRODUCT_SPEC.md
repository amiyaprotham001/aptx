# Product specification

## Product

**OneAPI Hub** — “All AI. One Workspace. One API.” A single workspace for
general users and developers to connect their own provider accounts (BYOK),
discover supported free and paid models, use real AI capabilities, and call
supported models through a unified API.

Free and paid access must be shown transparently. Paid routing requires
explicit user consent. A feature is not complete until its interface, trusted
server operation, ownership controls, failure states, documentation, and
relevant tests exist.

## Phase status

- [x] Phase 0 — Repository audit, initial product and architecture docs,
  dependency/license inventory, and delivery checklist.
- [ ] Phase 1 — Foundation: app shell and responsive overview are implemented;
  Supabase auth and the profile migration are wired but require project
  configuration. CI, focused unit tests, and Playwright shell/account-page
  smoke tests are present. Auth journeys and RLS still require a configured
  Supabase project and isolated test accounts.
- [ ] Phase 2 — Provider adapters, secure BYOK storage, and a verified model
  catalogue.
- [ ] Phase 3 — LiteLLM/internal gateway, public API, OneAPI keys, projects,
  scopes, rate limits, and usage accounting.
- [ ] Phase 4 — Real AI workspace, conversations, streaming, playground, and
  usage display.
- [ ] Phase 5 — Additional capability studios backed by real compatible
  providers.
- [ ] Phase 6 — Assistants, knowledge/RAG, agents, MCP, automation, and
  optional teams.
- [ ] Phase 7 — Admin, operations, security, accessibility, performance, and
  release hardening.

## Current user-visible behavior

- The overview explains the product and indicates Supabase configuration
  based only on syntactically valid public environment values; it does not
  claim the database is reachable.
- Sign-up, sign-in, and password recovery validate inputs on the server and
  call Supabase Auth when configured. Recovery responses do not disclose
  whether an account exists, and auth errors do not echo provider details.
- Email confirmation uses a same-site callback path. Supabase redirect allow
  lists must include the configured callback URL.
- `/account` verifies the session server-side, reads the caller's profile
  under RLS, permits only display-name changes, and supports sign-out. Missing
  database setup is shown as an error rather than a successful fallback.
- AI/provider features are clearly labeled planned and have no active
  navigation links.

## Product rules

1. Never invent model prices, free quotas, availability, usage, or successful
   AI responses.
2. Never fall back to paid models without explicit permission.
3. Keep provider and gateway credentials server-side and redact them from
   errors and logs.
4. Enforce ownership and permissions on the server and in database RLS.
5. Hide unfinished modules or label them as planned; do not make dead links.
6. Document external service requirements and known limitations honestly.
