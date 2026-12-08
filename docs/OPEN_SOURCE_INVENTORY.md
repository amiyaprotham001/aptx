# Open-source inventory

Direct dependencies and licenses were checked against npm package metadata
and upstream repositories on 2026-12-08. Exact resolutions are in
`package-lock.json`. The packages are maintained by the upstream projects
listed below; keep them patched and review the complete transitive tree before
release.

| Package | Version | License | Purpose, source, maintenance, and security notes |
| --- | --- | --- | --- |
| Next.js | 16.5.1 | MIT | Full-stack App Router; [Vercel](https://github.com/vercel/next.js) maintains it. Keep framework security updates current. |
| React / React DOM | 19.3.1 | MIT | UI rendering; [React](https://github.com/facebook/react) project. UI only; server actions still require server-side authorization. |
| Tailwind CSS | 4.3.3 | MIT | Styling foundation; [Tailwind Labs](https://github.com/tailwindlabs/tailwindcss). Build-time CSS tooling. |
| `@tailwindcss/turbopack` | 4.3.3 | MIT | Tailwind integration; [Tailwind Labs](https://github.com/tailwindlabs/tailwindcss). Build-time only. |
| `@supabase/ssr` | 0.12.7 | MIT | Cookie-aware Supabase SSR; [Supabase](https://github.com/supabase/ssr). Cookie/session handling is security-sensitive; use the documented Proxy pattern. |
| `@supabase/supabase-js` | 2.120.0 | MIT | Supabase Auth/database client; [Supabase](https://github.com/supabase/supabase-js). Only the publishable key is used; protect data with RLS. |
| Lucide React | 1.89.0 | ISC | Inline icons; [Lucide](https://github.com/lucide-icons/lucide). SVG components; no provider/network access. |
| Zod | 4.6.7 | MIT | Server input/config validation; [Zod](https://github.com/colinhacks/zod). Validation is repeated on trusted server boundaries. |
| Vitest | 5.1.2 | MIT | Unit tests; [Vitest](https://github.com/vitest-dev/vitest). Development-only test dependency. |
| `@playwright/test` | 1.65.2 | Apache-2.0 | Chromium browser tests; [Microsoft Playwright](https://github.com/microsoft/playwright). Development-only; browsers are installed separately for local/CI tests. |
| TypeScript | 5.9.3 | Apache-2.0 | Type checking; [Microsoft](https://github.com/microsoft/TypeScript). Development-only compiler. |
| ESLint | 10.16.0 | MIT | Current supported linter; [ESLint](https://github.com/eslint/eslint). Development-only. |
| `eslint-config-next` | 16.5.1 | MIT | Next.js lint rules; maintained with [Next.js](https://github.com/vercel/next.js/tree/canary/packages/eslint-config-next). Development-only. |
| `@types/node` | 24.19.4 | MIT | Node.js type declarations; [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped). Development-only. |
| `@types/react` | 19.3.3 | MIT | React type declarations; [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped). Development-only. |
| `@types/react-dom` | 19.3.0 | MIT | React DOM type declarations; [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped). Development-only. |

No LibreChat code, templates, or dependencies have been copied or embedded.
shadcn/ui, React Hook Form, and LiteLLM are not currently dependencies.
`eslint-config-next` 16.5.1 supports ESLint 10, although some transitive React
lint plugins still declare peer ranges only through ESLint 9. npm reports
those stale peer ranges; the supported Next.js flat config passes lint checks.

References: [Next.js](https://nextjs.org/),
[Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client),
[Tailwind CSS](https://tailwindcss.com/),
[Lucide](https://lucide.dev/), and [Zod](https://zod.dev/).
