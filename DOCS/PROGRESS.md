# PROGRESS — HSE BRIDGE

## Current State (2026-11-29)

**Working:** Formation LMS (courses, enrollments, quizzes, certificates), Boutique EPI/EPC (10 categories, products, quotes), Recrutement HSE (jobs, candidates, applications), custom JWT auth, AR/FR i18n with RTL support.

**Database:** PostgreSQL + Prisma. Additive schema only. Test accounts: `admin@qhse.local` / `Admin123!`, `student@qhse.local` / `Student123!`.

**Verified slices:**
- Phase 1B: Dynamic formations foundation (CourseSection, 7-module HSE course, 3 certificate types, bilingual fields) ✅
- Phase 1D: Attendance mode and sessions (ONLINE/ONSITE, session management) ✅
- Phase 2B: Product catalog (10 EPI/EPC categories with 50+ products, bilingual, image storage) ✅
- Phase 3: Job board (JobPosting, CandidateProfile, Application models) ✅
- Phase 5: Integration and polish ✅
- Slice A: Admin-editable category cover images (commit `132bb68`) ✅
- Slice B: Admin-editable site settings - contact/social (commit `2e5add2`) ✅

**Pending:**
- Complete hardcoded replacements from Slice B audit: `BoutiquePageClient.tsx:248`, `CategoryProductsClient.tsx`, `contact/page.tsx`, `recrutement/page.tsx`, `lib/email.ts`, certificate PDF footer
- Add `SITE_URL` env var, wire into `layout.tsx` metadata/OG/sitemap/robots

**Next:** Slice D (Formation HSE complète + company trainings), then Slice C (dynamic content blocks), then Slice E (cart/form bugs).

## Rules

- Additive Prisma changes only (`npx prisma db push`)
- Never hardcode content: marketing copy, stats, contact info, catalogue items, prices → DB + admin UI
- AR/FR lockstep, RTL-safe CSS, `data-testid` on all elements
- Test via Prisma setup, not UI. Playwright only. actionTimeout 5s
- One commit per slice, explicit paths, no push
- Run `npm run build` and `npx tsx scripts/check-translation-keys.ts` before committing
- No report .md files; update this file (≤40 lines) after each phase

## Schema Changes Log

- Phase 1B: CourseSection, course fields (sectionId, audience, salesMode, contentLanguage, isListedStandalone), Module bilingual fields, CourseInfoItem, CertificateType, PracticalValidation, CourseResource
- Phase 1D: AttendanceMode enum, CourseSession, PracticalSession, CourseSessionMode/Status enums
- Phase 2B: ProductCategory (10 EPI/EPC categories), Product (image, specs, certifications)
- Slice A: ProductCategory.coverImage, ProductCategory.coverUpdatedAt
- Slice B: SiteSettings singleton (whatsapp, phone, email, website, social, messages)
