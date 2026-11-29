# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev              # Start Next.js dev server on :3000
npm run build            # Production build (also runs tsc)
npx prisma db push       # Push schema changes (no migration file)
npx prisma generate      # Regenerate Prisma client after schema edits
npx tsx scripts/check-translation-keys.ts  # Must stay at 0 divergence
npm run test:e2e         # All Playwright tests, headless
```

> **Before committing**: run `npm run build` and `npx tsx scripts/check-translation-keys.ts`. Both must pass.

## Three-pillar product

| Pillar | Public routes | Admin routes | Key models |
|---|---|---|---|
| Formation LMS | `/courses`, `/courses/[slug]/learn` | `/admin/courses`, `/admin/enrollments` | `Course`, `Module`, `Lesson`, `Enrollment` |
| Boutique EPI/EPC | `/boutique`, `/boutique/[category]` | `/admin/boutique/products`, `/admin/boutique/categories` | `ProductCategory`, `Product`, `QuoteRequest` |
| Recrutement HSE | `/recrutement` | `/admin/recrutement/jobs`, `/admin/recrutement/candidates` | `JobPosting`, `CandidateProfile`, `Application` |

## Auth and i18n

- **Auth**: Custom JWT (HS256, 7-day TTL). `getCurrentUser()` verifies session. `requireRole()` enforces ADMIN.
- **i18n**: All user-visible strings go through `src/lib/i18n/`. Add to `types.ts` first, then `fr.ts` and `ar.ts` in lockstep. Run the check script after any addition.
- **RTL**: Use Tailwind logical properties (`ps-*`/`pe-*`, `ms-*`/`me-*`, `text-start`/`text-end`). The `isRtl` boolean from `useI18n()` drives conditional class logic.

## Database (Prisma + PostgreSQL)

**Additive schema rule**: only add models and fields — never rename, delete or alter existing columns. Use `npx prisma db push` (not migrate). List every schema change in `DOCS/PROGRESS.md`.

## Working Rules

1. Start with an audit + plan (≤15 lines). Wait for "ok" before editing.
2. Read the real code first (schema.prisma, components, API routes). Never guess field names or selectors.
3. Work in slices of ≤5 files. After each slice: `npx tsc --noEmit`, then only the relevant Playwright test (`-g "name" --max-failures=1`).
4. Full `npm run build` and full test suite only at the end of a phase.
5. Test setup via Prisma, not UI. Prisma log level 'error' in tests. actionTimeout 5s.
6. Do NOT create report/summary .md files. After a phase, add ≤5 lines to `DOCS/PROGRESS.md`.
7. If a shell command can't run, give me the PowerShell command and wait. Never claim success without real output.
8. When a command fails: show the first error only, state the root cause, then fix. No blind retries.
9. One commit per slice, explicit paths, no `git add -A`, no push.
10. **NO HARDCODED CONTENT.** Any text, number, link, image, list item or setting that an owner may want to change (marketing copy, stats, contact info, catalogue items, prices, offer labels) must come from the database and be editable in the admin. Only UI chrome (buttons, validation messages) lives in i18n files. Before finishing a slice, grep your diff for literal user-facing strings and numbers and justify each one. If static vs dynamic is unclear, ask first.
