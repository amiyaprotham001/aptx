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
- [ ] Phase 1 — Foundation: app shell, responsive overview, and an
  account-scoped recent-request metadata panel are implemented;
  Supabase auth and the profile migration are wired but require project
  configuration. CI, focused unit tests, and Playwright shell/account-page
  smoke tests are present. Auth journeys and RLS still require a configured
  Supabase project and isolated test accounts.
- [ ] Phase 2 — Partial: one OpenAI adapter, encrypted BYOK lifecycle, and
  account-backed model discovery exist. More providers, verified capability
  and Free/Paid metadata, model details/favorites, and Supabase integration
  tests remain.
- [ ] Phase 3 — LiteLLM/internal gateway, public API, OneAPI keys, projects,
  scopes, rate limits, and usage accounting.
- [ ] Phase 4 — Partial: authenticated streaming text chat exists for a
  connected OpenAI account. Persistent conversations/history, file handling,
  playground, and verified usage display remain.
- [ ] Phase 5 — Additional capability studios backed by real compatible
  providers.
- [ ] Phase 6 — Assistants, knowledge/RAG, agents, MCP, automation, and
  optional teams.
- [ ] Phase 7 — Admin, operations, security, accessibility, performance, and
  release hardening.

The Definition of Done for a release candidate is **not met**. This repository
does not yet have a configured Supabase project, live provider credential,
public developer API, or production deployment.

## Required product scope status

| Area | Implemented and verified here | Remaining before the area is complete |
| --- | --- | --- |
| A. Accounts and onboarding | Email/password auth actions, callback, recovery, verified profile read/update, sign-out | Live Supabase auth journeys, onboarding, OAuth, session/device controls, export/deletion |
| B. Dashboard | Honest foundation overview, setup status, and latest five account-owned provider request records (status and latency when recorded) | Live configured-Supabase verification, request counts, trends, errors, favorites, and usage summaries |
| C. AI workspace | OpenAI text chat, account-scoped model selection, streaming, stop, per-request billing confirmation | Durable conversations/history, rename/archive, files, assistants, folders, exports, sharing, usage details |
| D. Capability studios | Text chat only | Real, tested image/audio/video/document/search/coding/agent adapters |
| E. Model discovery | Dynamic OpenAI account model IDs | Verified capability/modality, Free/Paid class, price, context/limits, detail pages, favorites, freshness |
| F. Free/Paid hubs | No price claim; provider charging is disclosed and each chat requires confirmation | Reliable model cost/access metadata, Free Only/Paid Only modes, persistent consent settings, tested routing policy |
| G. BYOK | One encrypted OpenAI key per user; validate, replace, rename, enable/disable, revoke | Other provider adapters, broader validation, automated key rotation and live Supabase integration |
| H. Unified gateway | Authenticated same-origin workspace routes with safe errors, request IDs, bounded input/output and rate limiting | Public `/api/v1`, hashed OneAPI keys, projects/scopes/budgets, additional endpoints and gateway |
| I. Developer center | Not implemented | Projects, developer keys/playground/docs/SDKs/logs/analytics |
| J. Routing/fallback | No fallback; model must be listed for the caller's OpenAI account | User policies and compatibility-aware fallback with tested free/paid enforcement |
| K. Personal AI/knowledge/MCP | Not implemented | Assistants, prompts, memory, private RAG, authorized tools, MCP and workflow controls |
| L. Analytics/billing/teams | Request metadata only; no platform billing | Usage analytics, budgets/alerts, approved payment integration, teams, configured notifications |
| M. Admin | Not implemented | Server-checked admin routes, catalogue controls, audit, operational dashboards |
| Design/accessibility | Existing responsive dark design and basic keyboard/focus support | Light theme, persisted theme preference, full responsive/accessibility audit and component system |
| Data governance | Auth-owned profiles, provider connections, safe request metadata, RLS and tested ownership RPCs | Remaining product schemas, Supabase-stack integration tests, retention jobs and account deletion workflow |

## Current user-visible behavior

- The overview explains the product and indicates Supabase configuration
  based only on syntactically valid server environment values; it does not
  claim the database is reachable.
- The overview shows the signed-in user's five most recent provider request
  records from the RLS-protected metadata table. It includes only provider,
  model, request ID, timestamp, HTTP status, and recorded latency; it never
  reads or displays prompts, responses, or credentials. Signed-out, empty,
  configuration, and query-error states are distinct.
- Sign-up, sign-in, and password recovery validate inputs on the server and
  call Supabase Auth when configured. Recovery responses do not disclose
  whether an account exists, and auth errors do not echo provider details.
- Email confirmation uses a same-site callback path. Supabase redirect allow
  lists must include the configured callback URL.
- `/account` verifies the session server-side, reads the caller's profile
  under RLS, permits only display-name changes, and supports sign-out. Missing
  database setup is shown as an error rather than a successful fallback.
- `/providers` supports adding/replacing, validating, renaming,
  enabling/disabling, and revoking one OpenAI BYOK connection. The API key is
  validated against OpenAI's model-list endpoint and stored encrypted.
- `/workspace` dynamically lists models returned by the connected OpenAI
  account and streams chat completions through a same-origin authenticated
  route. Billing must be explicitly confirmed per request; model prices and
  Free/Paid classification are unknown. Conversation content is not persisted.
- Other providers and capabilities remain marked planned or unsupported.

## Product rules

1. Never invent model prices, free quotas, availability, usage, or successful
   AI responses.
2. Never fall back to paid models without explicit permission.
3. Keep provider and gateway credentials server-side and redact them from
   errors and logs.
4. Enforce ownership and permissions on the server and in database RLS.
5. Hide unfinished modules or label them as planned; do not make dead links.
6. Document external service requirements and known limitations honestly.
