<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## OneAPI Hub project rules

- Read `docs/PRODUCT_SPEC.md` and the relevant architecture/security docs before implementing product work.
- Keep this repository as a single Next.js App Router application. Use Server Components by default and keep privileged operations server-side.
- Never display fabricated provider availability, model pricing, usage, or successful AI results. Unavailable integrations must be labeled clearly.
- Never expose provider credentials, Supabase service-role keys, or internal gateway credentials to the browser. Do not add secrets to tracked files.
- Add versioned Supabase schema changes under `supabase/migrations/`; enable RLS and test ownership policies for every user-owned table.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` for meaningful changes.
- Keep `.env.example`, setup docs, and feature-status documentation current. Do not deploy, spend money, or create external resources without approval.
