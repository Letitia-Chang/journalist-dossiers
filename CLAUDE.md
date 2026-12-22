# Press Dossier: notes for AI coding assistants

Open-source PR research tool: company profile → journalist dossiers → evidence-backed fit scores → pitch drafts (Gmail drafts, never sent). One company per deployment.

## Stack and commands

React + Vite + Tailwind (`client/`), Express + TypeScript + PostgreSQL (`server/`), Claude for analysis.

```bash
npm run dev                          # API :3001, app :5173
npm run lint && npm run typecheck && npm test && npm run build
npm run migrate:up --prefix server   # apply migrations (needs DATABASE_URL)
```

Tests need `DATABASE_URL` pointing at any local Postgres server. They create, migrate and drop their own databases and never touch the one it names.

## Rules of the codebase

- Every AI prompt about fit or story reads the company profile via `profileToPrompt()` (`server/src/lib/companyProfile.ts`). Never hard-code company details or example companies into prompts or UI copy.
- Scores carry a rationale and evidence URLs; evidence is filtered to the journalist's recorded articles (`parseScoringResponse`).
- Parse third-party HTML with `loadHtml()` (`server/src/lib/html.ts`), not `cheerio.load` directly.
- CI fails on high or critical advisories in production dependencies. An exception goes in `.github/audit-allowlist.json` with a reason and an expiry date.
- Fetching third-party pages goes through `server/src/lib/http.ts` (honest User-Agent, robots.txt).
- Every query on an organization's data is scoped by `org_id` from the JWT. Roles: member < admin < owner (`requireRole`).
- Migrations are CommonJS files in `server/migrations`; add new ones, don't edit old ones.
- Express: register literal routes before parameterized ones.
- Human in the loop: no automatic sending, adding or publishing. Gmail scope is `gmail.compose` only.
- Never commit secrets (`.env`, `*.db`, `company.config.json` are ignored).

See `docs/architecture.md` and `docs/configuration.md`.
