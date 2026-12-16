# PROGRESS — HSE BRIDGE

## Current State (2026-12-03)

**Working:** Formation LMS (courses, enrollments, quizzes, certificates), Boutique EPI/EPC (10 categories, products, quotes), Recrutement HSE (jobs, candidates, applications), custom JWT auth, AR/FR i18n with RTL support, dynamic content blocks, admin content editor.

**Database:** PostgreSQL + Prisma. Additive schema only. Test accounts: `admin@qhse.local` / `Admin123!`, `student@qhse.local` / `Student123!`.

**Completed slices (2026-12-03):**
- Slice 0: Housekeeping ✅
- Slice A: Admin-editable category cover images ✅
- Slice B: Admin-editable site settings (contact/social) ✅
- Slice B2: Hardcoded replacements (WhatsApp, emails, qhsebridge.com domain) - commit `818f1d0` ✅
- Slice C: Dynamic content blocks (hero, stats, pillars, CTA) - commits `3659b04`, `3627a67`, `7f7b46d` ✅
- Slice D: Formation HSE complète + company trainings ✅
- Slice E: Cart/form UX fixes (readable inputs, optimistic updates, "Sur devis") - commit `71596d2` ✅

**What's new:**
- Renamed "Recrutement HSE" to "Conseil HSE" (FR) / "استشارات HSE" (AR) across navigation, footer, homepage, and routes (with redirect).
- Added complete EPI &amp; EPC products catalogue (`/catalogue`) parsing `catalogue.json` with category filters, search box, responsive product cards, and WhatsApp quote actions.

**Next:** Continue with remaining DYNAMIC_ADMIN_ADDENDUM phases or other priorities.

**Catalogue 2026 boutique:** Imported 165 catalogue products into 6 editable categories. Existing products are hidden rather than deleted. Product images, references, gammes, catalogue pages and descriptions are stored in Prisma. Re-run with `npm run boutique:import-catalogue`.

## Rules

- Additive Prisma changes only (`npx prisma db push`)
- Never hardcode content: marketing copy, stats, contact info → DB + admin UI
- AR/FR lockstep, RTL-safe CSS, `data-testid` on all elements
- Test via Prisma setup. Playwright only. actionTimeout 5s
- One commit per slice, explicit paths, no push
- Run `npm run build` and `npx tsx scripts/check-translation-keys.ts` before committing

## Schema Changes Log

- Phase 1B: CourseSection, course fields, Module bilingual fields, CertificateType, PracticalValidation, CourseResource
- Phase 1D: AttendanceMode enum, CourseSession, PracticalSession
- Phase 2B: ProductCategory, Product
- Slice A: ProductCategory.coverImage, coverUpdatedAt
- Slice B: SiteSettings singleton (whatsapp, phone, email, website, social)
- Slice C: ContentBlock (key, type, titleFr/Ar, bodyFr/Ar, items, metadata, isVisible, sortOrder)
