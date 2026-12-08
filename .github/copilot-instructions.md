# OneAPI Hub instructions

- Follow `AGENTS.md` and the product/architecture/security documentation in
  `docs/`.
- Keep the implementation in the single root Next.js App Router application.
- Build real flows only. Mark unavailable integrations clearly; do not invent
  providers, prices, quotas, usage, AI output, or success states.
- Keep credentials and privileged operations server-side. Add a migration and
  deny-by-default RLS policy for every user-owned database table.
- Do not add a dependency without recording its purpose and license in
  `docs/OPEN_SOURCE_INVENTORY.md`.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.
- Do not deploy, incur costs, or create production resources without explicit
  approval.
