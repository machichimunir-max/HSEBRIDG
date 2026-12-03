# HSE BRIDGE: next slices queue (0 → A → B → D → C)

> **For Cursor:** read `CLAUDE.md` working rules first, then this file. Work through the slices IN THIS ORDER.
> Before each slice, check whether it is already done (`git log`, `DOCS/PROGRESS.md`) and skip it if so.
> For each slice: **audit (≤ 15 lines, no code) → wait for my "ok" → implement in sub-slices of ≤ 5 files → give me the verification commands → STOP.** I run them and paste the output. One commit per slice, explicit paths, no push.
> Never assume two agents can edit the project at the same time. If the context passes ~70%, write ≤ 5 lines for the current slice in `DOCS/PROGRESS.md` and tell me to `/clear` and resume with: "Resume DOCS/NEXT_SLICES.md at Slice X".

---

## Rules for all slices

- `CLAUDE.md` working rules apply (short replies, read the real code first, `npx tsc --noEmit` then ONE targeted Playwright test, test setup via Prisma, no report `.md` files, never claim success without my command output).
- **NO HARDCODED CONTENT.** Anything an owner may want to change (marketing text, stats, contact info, catalogue items, prices, labels of offers) comes from the database and is editable from the admin, ADMIN only, enforced server-side with `requireRole`. Only UI chrome (buttons, validation messages) lives in i18n files. Before finishing a slice, grep your diff for user-facing literals and numbers and justify each one.
- AR/FR everywhere, RTL, `data-testid` on every new element.
- **Additive migrations only.** Before any data change, give me the PowerShell backup command and wait. Seeds contain only facts I gave you; **never invent URLs, numbers or stats.**
- **Uploads:** stored in `uploads/` (outside `public/`) and served through a public GET API route with cache headers. Images: JPG/PNG/WebP only (NO SVG), max 2 MB, magic bytes check, random filenames. Everything goes through one `saveImage/deleteImage` helper so storage can move to object storage later.
- **Site URL:** one env var `SITE_URL` (canonical domain: `qhsebridge.com`), used by metadata, OG tags, sitemap and robots.
- Reuse: build `<ImageUploadField/>` once (Slice A) and reuse it afterwards.
- If something is unclear (static vs dynamic, which module belongs to which certificate...), ask me before coding.

---

## Slice 0: Housekeeping (small, do first)

- [ ] Add the NO HARDCODED rule above as rule 10 of `CLAUDE.md`. Keep `CLAUDE.md` under 60 lines. In `AGENTS.md` add one line: "Follow CLAUDE.md first."
- [ ] Copy `DOCS/PROGRESS.md` to `docs-archive/PROGRESS_OLD.md`, then rewrite `DOCS/PROGRESS.md` in ≤ 40 lines: current state, what is verified, what is pending, next step
- [ ] Give me PowerShell commands (do not delete anything) to move the report-style files into `docs-archive/`: `EMERGENCY_TYPESCRIPT_FIX*`, `PROJECT_COMPLETION_SUM*`, `TEST_FIXES_*`, `TYPESCRIPT_BUILD_FIXES*`
- [ ] Tell me whether `DEVELOPMENT_CREDENTIALS.md` or any other secret file is tracked by git. If yes, give me the commands to untrack it (`git rm --cached` + `.gitignore`)
- [ ] Tell me what `fix-typescript-errors.js` does. Do not run it
- [ ] Show a short `git status` summary and propose small commits for the verified pending work (explicit paths only)

## Slice A: Boutique category cover image (admin-editable)

Public catalogue "Nos 10 catégories d'équipements": each category card has a cover image. The admin must be able to replace it with an image of their choice.

- [ ] Audit: category model, public catalogue page and card component, admin categories page, how images are stored and served today (`public/images/boutique` vs `uploads/`), where the current default covers come from
- [ ] Nullable `coverImage` and `coverUpdatedAt` on the category model; if empty, show the current default image
- [ ] `saveImage/deleteImage` helper + public GET route serving `uploads/covers/` (see rules above)
- [ ] Upload API: ADMIN only, multipart, validations above, deletes the old file on replace; a DELETE action resets to the default
- [ ] Public card: URL with cache busting (`?v=coverUpdatedAt`), fixed aspect ratio, `object-fit: cover`, alt text from the category name (AR/FR)
- [ ] Admin categories page: "Changer l'image" button, live preview, "Rétablir l'image par défaut", hint "recommended 1200x675"
- [ ] Reusable `<ImageUploadField/>`
- [ ] Verify: `npx tsc --noEmit`, `npx playwright test -g "category cover" --max-failures=1`. Tests: admin uploads → public catalogue shows the new image; reset → default; non-admin/anonymous get 401/403; wrong type, oversize and fake-extension files rejected; cleanup of test files and rows

## Slice B: Site settings (contact info + social media)

- [ ] Audit: grep the whole repo for hardcoded phone/WhatsApp numbers, `wa.me` links, `mailto:`, instagram/tiktok/facebook URLs and the site domain (`hsebridge.ma` vs `qhsebridge.com` in metadata/OG/sitemap/robots), in components, i18n files, email templates, the PDF certificate footer and seeds. List each place (file:line) and which are visible to users: header, footer, floating WhatsApp button, WhatsApp buttons on cards, contact and recruitment pages. Is there an existing settings table/page and a cache/revalidation setup?
- [ ] Prisma singleton `SiteSettings`: `whatsappNumber` (digits with country code, e.g. `2127XXXXXXXX`), `phoneDisplay`, `contactEmail`, `websiteUrl`, `instagramUrl`, `tiktokUrl`, `facebookUrl`, `whatsappMessageAr/Fr`, `updatedAt`, `updatedBy`
- [ ] Cached `getSiteSettings()` with a tag; saving revalidates it so the public site updates immediately
- [ ] Admin page "Paramètres du site / إعدادات الموقع": zod validation. Moroccan numbers accepted as "07 08 78 74 88" or "+212..." and normalized; email format; social inputs accept a handle or a full URL, normalized to https URLs, allowed hosts only (instagram.com, tiktok.com, facebook.com), no `javascript:` or other schemes; `websiteUrl` https only. Live preview of the WhatsApp link
- [ ] Replace EVERY hardcoded occurrence from the audit with the settings. Empty fields hide their icon/link. External links: `target="_blank" rel="noopener noreferrer"`
- [ ] `SITE_URL` env var wired into metadata, OG, sitemap, robots
- [ ] Seed ONLY: phone/WhatsApp `07 08 78 74 88`, email `hsebridge0@gmail.com`, website `qhsebridge.com`, Instagram `hse_bridge0`. TikTok and Facebook stay EMPTY (I will paste the real URLs from the admin)
- [ ] Verify: `npx tsc --noEmit`, `npx playwright test -g "site settings" --max-failures=1`. Tests: admin saves → header, footer and WhatsApp links change on public pages; invalid phone/email/URL rejected; `javascript:` URL rejected; non-admin/anonymous get 401/403; empty social field hides the icon; cleanup restores the seed

## Slice D: "Formation HSE complète" + company trainings

Context: `/formations` still lists "NOS 8 FORMATIONS CLÉS": FOR-01 Animateur HSE (30 h), FOR-02 Supervisor HSE (40 h), FOR-03 Supervisor Levage (35 h), FOR-04 Responsable HSE (60 h), FOR-05 Inspecteur HSE (40 h), FOR-06 Travail en hauteur (20 h), FOR-07, FOR-08. A "Formation HSE complète" highlight (12 semaines, 72 h, 3 certificats) was added as static UI. I want ONE real course "Formation HSE complète" in the DB, the three old offers hidden, and the other formations aimed at companies.

Follow `DOCS/DYNAMIC_ADMIN_ADDENDUM.md` sections 1 and 2 (module table, 3 certificates) and Phase 1B. **Module → certificate mapping is an assumption: show it to me in the audit and wait for my confirmation.**

- [ ] Audit: are FOR-01..FOR-08 DB rows (Course) or constants in the code? What are "S'inscrire à cette session" and "Demander le syllabus" wired to? For Animateur / Supervisor / Responsable: modules, lessons, quizzes, enrollments, attestations (real vs test data). Where do "8 formations clés", "8+" and the 12/72/3 numbers come from? Does the "Formation HSE complète" course exist in the DB? Give me the plan, the migration and a seed dry-run, and ask me for the backup command before any data change
- [ ] Create the course "Formation HSE complète" (DRAFT) with the 7 modules (weeks, hours, topics) and the 3 certificate types from addendum section 2
- [ ] Animateur / Supervisor / Responsable: `isListedStandalone=false`, never deleted; old URLs redirect to the new course page; existing enrollments and attestations keep working. The job titles stay in Recrutement
- [ ] **Company trainings:** FOR-03 Supervisor Levage, FOR-05 Inspecteur HSE, FOR-06 Travail en hauteur, FOR-07 and FOR-08 are COMPANY trainings: `audience=COMPANY`, grouped under the section "Formations entreprises", still public. On their cards replace "S'inscrire à cette session" with **"Demander un devis"** and keep "Demander le syllabus". The real quote form and admin inbox come later (addendum Phase 1C); for now wire "Demander un devis" to the existing WhatsApp request flow with a prefilled message containing the formation name and code (number from Slice B settings). Do not touch their content
- [ ] The catalogue and its counters ("8 formations clés", "8+") are computed from published, listed courses in the DB
- [ ] Verify: `npx tsc --noEmit`, `npx playwright test -g "formation hse" --max-failures=1`. Tests: old cards not in the catalogue; old URL redirects; the course page shows 7 modules and 72 h from the DB; company cards show "Demander un devis"; an old enrollment/attestation still works; cleanup

## Slice C: Dynamic content blocks for the public pages

All of this was added as static UI and must become DB-driven and admin-editable: hero text and CTAs, "Pourquoi choisir l'Académie HSE Bridge" (4 points), the "Formation HSE complète" highlight, "Pour les particuliers / Pour les entreprises" with link chips, the stats strip (8+ / 10+ / 500+ / 98%), the "3 pôles d'expertise" cards with bullet lists, the final CTA, the footer text.

- [ ] Audit: for every block, where is the text/data defined (file:line)? Where does the **"40" badge on the cart icon** come from (hardcoded, test data, a guest cart in cookie/localStorage)? Is it a bug? Is there an existing content/settings/homepage-sections model or admin page to reuse? Propose the smallest data model (e.g. `ContentBlock`: key unique, type, title/body AR+FR, items JSON, isVisible, sortOrder) and the list of blocks
- [ ] Public pages render each block from the DB (FR/AR, RTL). Chrome labels stay in i18n; content comes from the DB
- [ ] Admin page "Contenu du site / محتوى الموقع": one editor per block, FR + AR fields, add/remove/reorder items, show/hide toggle, link fields validated (internal path or https only), live preview, "reset to default"
- [ ] **Computed values are never typed by hand:** number of formations and categories; for the Formation HSE complète highlight, the weeks/hours/number of certificates come from the course and certificate types in the DB (hide the highlight if the course does not exist)
- [ ] Marketing stats ("500+ talents", "98% satisfaction") are optional admin fields, **hidden until I fill them**. Do not invent numbers
- [ ] Seed the blocks with the CURRENT texts so the site looks identical right after the migration
- [ ] ADMIN only via `requireRole`; cache tag revalidation on save so the public site updates immediately
- [ ] Verify: `npx tsc --noEmit`, `npx playwright test -g "site content" --max-failures=1`. Tests: admin edits a title (FR and AR) → public page changes; hiding a block removes it; invalid link rejected; non-admin/anonymous get 401/403; computed counts follow the DB; cleanup restores the seed

---
SLICE E (bug fixes on the LIVE site qhsebridge.com): cart and form polish. Follow CLAUDE.md working rules. Audit first, reply ≤ 15 lines, no code yet.

REPORTED BY ME (tested on my phone, mobile Chrome):
1. /panier: every time I change a quantity, the whole page refreshes and gets slow and heavy.
2. Every cart line shows "0 MAD".
3. The cart badge differs between pages (4 on /panier, 40 on /formations).
4. In the Entreprise devis form (and probably all forms) the text I type is pale grey and almost unreadable, same as the placeholder; fields have no visible labels.

PHASE 1: Audit (read-only)
- Cart code path: what happens on a quantity change (router.refresh, full refetch, a server action revalidating the whole page, form submit)? Why is it slow?
- Where does each badge number come from (sum of quantities vs number of lines vs a stale cookie/localStorage)?
- "0 MAD": is the price null/0 in the DB? Which products have no price? What should the cart do for them?
- Form styles: which classes/CSS set the input text and placeholder colors? Is the inherited color wrong (light text from a dark theme)? List the shared input component(s) and every form that uses raw inputs.
- Reply with causes and a plan.

PHASE 2: Implement (after my "ok", ≤ 5 files per sub-slice)
- Quantity: +/- stepper and numeric input (inputMode="numeric"), min 1, sensible max, optimistic local update, debounce ~500 ms, one lightweight API call per change (no full page refresh, no router.refresh), per-line pending state, rollback on error; totals recalculated locally and confirmed by the server response. The server validates stock and quantity and never trusts client prices.
- Badge: one source of truth, computed the same way everywhere (total quantity), updated without reload.
- Prices: products without a price (null or 0) must NOT be purchasable in "Particulier" mode: show "Sur devis" and offer them only in the Entreprise devis flow. Never display "0 MAD". In the admin product form the price is required for products with salesMode CART or BOTH (addendum Phase 2B).
- Forms: ONE shared Input/Textarea/Select style used by ALL forms (cart/checkout, devis, contact, recruitment, login/signup): text #0f172a on white, placeholder slate-500 or darker, visible border and focus ring, WCAG AA contrast (≥ 4.5:1), font-size ≥ 16px (no zoom on mobile), a real visible <label> above each field, readable error messages. Check FR and AR (RTL).
- Do not touch unrelated pages.

PHASE 3: Verify (commands for me to run, claim nothing)
npx tsc --noEmit
npx playwright test -g "cart" --max-failures=1
Tests: a quantity change does not reload the page and updates totals; the badge shows the same value on /panier and on another page; a product without a price cannot be added as Particulier; contrast check on input text. One commit, explicit paths, no push.
## After the slices

Continue with `DOCS/DYNAMIC_ADMIN_ADDENDUM.md` section 6 (remaining Phase 1B, then 1D, 1C, Phase 2 ...), same rules, same one-slice-at-a-time process.

## Progress

- Slice 0: not started
- Slice A: not started (check git log first, it may be done)
- Slice B: not started
- Slice D: not started
- Slice C: not started
