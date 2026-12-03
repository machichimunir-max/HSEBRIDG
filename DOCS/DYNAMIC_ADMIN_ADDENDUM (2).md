# HSE BRIDGE — Addendum to DYNAMIC_ADMIN_PHASES.md (v3)

> **For Cursor / AI agent:** Read `DOCS/DYNAMIC_ADMIN_PHASES.md` first, then this file, then `AUTONOMOUS_RULES.md`.
> This addendum extends Phase 1 (dynamic course categories), Phase 2 (store) and Phase 4 (homepage). **Where the two files conflict, this addendum wins.**
> Work one phase at a time, in the order of section 6. After each phase: tick the checkboxes, update `DOCS/PROGRESS.md` with REAL numbers, then **STOP and wait for my approval**.
> v3 replaces v1 and v2: "Formation HSE" is ONE complete program with modules and 3 certificates (section 2), not 3 tracks, and the delivery is hybrid: **each student chooses Online or Présentiel** (Phase 1D).

---

## 0. Stack correction

The project is **Next.js + Prisma + PostgreSQL** (`prisma/schema.prisma`, `requireRole`, Playwright tests), not Supabase.
Wherever the main file says Supabase tables, RLS or Storage, translate it to: Prisma models + migrations + server-side authorization (`requireRole`) + the existing `uploads/` pattern (outside `public/`).

## 1. New requirements (from the owner)

1. **Formation HSE (individuals):** the existing Animateur HSE, Supervisor HSE and Responsable HSE formations are merged into ONE offer named **"Formation HSE complète"** (content in section 2).
2. **Company trainings stay as they are**, aimed at companies: Incendie, Espace confiné, Travail en hauteur, Risque électrique, LOTO, ISO 45001/14001, etc.
3. **New: Énergie solaire**: training for people who want to create a company in the solar field.
4. **New: English language courses**, in their own separate section (English as a subject, not an English UI; the UI stays AR/FR).
5. **Boutique:** add a **shopping cart for individuals** and keep the **quote (devis) flow for companies**. Both must exist.

## 2. Formation HSE complète: reference content (from the owner's slides, use as seed data)

- Title FR: "Formation HSE complète". AR: "تكوين كامل فـ HSE مع 3 شهادات"
- Facts: **3 mois (12 semaines)**, **6 h par semaine** (3 séances de 2 h), **72 h théorie + pratique**
- **Pour qui ?** Débutants qui veulent entrer dans l'HSE; Techniciens, ouvriers, chefs d'équipe; Diplômés à la recherche d'un emploi; Aucun prérequis
- **Vous recevez:** 3 certificats de fin de formation; Modèles de documents HSE; Accompagnement vers l'emploi

| Code | FR | AR | Weeks | Hours | Topics |
|---|---|---|---|---|---|
| M1 | Fondamentaux HSE | أساسيات HSE | 1–2 | 12 | Rôle de l'HSE & inspections; Danger, risque, accident; Code du travail (loi 65-99); Matrice d'évaluation des risques |
| M2 | Risques critiques | المخاطر الكبرى | 3–6 | 24 | Travail en hauteur; Électricité & consignation; Levage, engins, excavation; Espaces confinés, travail à chaud |
| M3 | Documentation HSE | الوثائق ديال HSE | 7–8 | 12 | Permis de travail, JSA; Rapport d'incident, arbre des causes; Toolbox (quart d'heure sécurité); Plan HSE, registres, reporting |
| M4 | SST – Secourisme | الإسعافات الأولية | 9 | 6 | Protéger, examiner, alerter; PLS, hémorragies, brûlures; Massage cardiaque (RCP); Mises en situation |
| M5 | Lutte contre l'incendie | مكافحة الحرائق | 10 | 6 | Triangle du feu, classes de feux; Types d'extincteurs; Plan d'évacuation; Exercice d'extinction réel |
| M6 | Environnement | البيئة والتسيير | 11 | 6 | Gestion des déchets, pollution; ISO 14001 / ISO 45001; Indicateurs (TF, TG); Inspections et audit |
| Final | Projet & examens | المشروع والامتحانات | 12 | 6 | Projet : plan HSE d'un chantier; Examen écrit HSE; Évaluations SST & incendie; Remise des 3 certificats |

Total = 72 h. The 3 certificates:

| Certificate | Subtitle | Requirements (**module mapping is an assumption, owner to confirm; in-person practical parts are confirmed**) |
|---|---|---|
| Formation HSE | Risques, prévention, management | M1 + M2 + M3 + M6 + written HSE exam + project |
| SST – Secourisme | Protéger, alerter, secourir | M4 + SST evaluation; practical part always in person, also for online students |
| Lutte contre l'incendie | Extincteurs, évacuation | M5 + fire evaluation; real extinguishing exercise always in person, also for online students |

## 3. Business model

| Audience | Section | Examples | How they buy |
|---|---|---|---|
| Individuals | Formation HSE | Formation HSE complète (1 program, 3 certificates) | enroll (price set by admin, free allowed) |
| Companies | Formations entreprises | Incendie, Espace confiné, Travail en hauteur... | request a quote / group session |
| Individuals (future entrepreneurs) | Énergie solaire | entrepreneurship + technical + safety | enroll |
| Everyone | Langues | English (levels) | enroll |
| Individuals | Boutique | PPE/EPC products | cart → order |
| Companies | Boutique | same products, volumes | cart → quote request |

## 4. Global rules (every phase)

- **Additive migrations only** (new tables, new nullable columns with defaults). Never drop or rename existing columns in these phases.
- **Preserve all existing data:** courses, enrollments, lesson progress, attestations (certificates), quiz results, products, quotes. Old courses are hidden and redirected, never deleted.
- **Before any migration/seed that changes data:** give me the PowerShell backup command for my database, wait for my confirmation, and run the seed in `--dry-run` mode first (print what it would change).
- Never run tests against a production database. Check `DATABASE_URL` and tell me which DB the tests use.
- **Nothing hardcoded:** sections, audiences, modules, certificate types, shipping zones, payment methods, labels all come from the DB with AR/FR/EN names.
- i18n AR/FR for every label, full RTL. No English strings in the UI (except the English course content itself).
- Server-side validation and authorization on every route. **Never trust prices, totals or certificate eligibility sent by the client.**
- `data-testid` on every new UI element; Playwright tests with `@test.local` data and safe cleanup.
- PowerShell syntax only. Never claim "done/passing" without real command output: give me the commands and wait.
- Git: explicit paths only, never `git add -A`, no push.

## 5. Phases

### PHASE 1B: Sections, audience and the "Formation HSE complète" program

Prisma (names indicative, follow existing conventions; audit first, then propose the smallest change):
- `CourseSection` (slug unique, names AR/FR/EN, descriptions, icon, audience `INDIVIDUAL|COMPANY|BOTH`, sortOrder, isActive)
- `Course` gets: `sectionId`, `audience`, `salesMode` (`ENROLL|QUOTE|BOTH`), `contentLanguage` (`fr|ar|en`), `isListedStandalone` (default true), `totalHours`, `durationWeeks`, `sessionsPerWeek`, `hoursPerSession`, `allowedModes` (`ONLINE`, `ONSITE`, or both; see Phase 1D)
- `Module` gets: `code` (M1..M6, Final), `weekFrom`, `weekTo`, `hours`, names AR/FR/EN, icon key; plus outline bullets (`ModuleTopic` table or JSON) that are NOT lessons
- `CourseInfoItem` (courseId, kind `AUDIENCE|OUTCOME`, labels AR/FR/EN, sortOrder) for "Pour qui ?" and "Vous recevez"
- `CertificateType` (courseId, slug, names AR/FR/EN, subtitle AR/FR/EN, sortOrder) with its requirements: required modules, requires written exam, requires practical validation
- `Attestation` gets nullable `certificateTypeId` (old rows keep null and keep working); unique per (user, course, certificateType)
- `PracticalValidation` (userId, courseId, certificateTypeId, validatedBy, validatedAt, notes): the instructor/admin confirms the practical parts (first-aid role plays, real extinguishing exercise)
- Evaluations: today a course has one quiz. Allow several evaluations per course, tied to a module or a certificate type (HSE written exam, SST evaluation, fire evaluation), without breaking existing quizzes
- `CourseResource` (courseId, moduleId nullable, titles AR/FR/EN, file path outside `public/`, enrolledOnly) for the "Modèles de documents HSE" (permis de travail, JSA, rapport d'incident, toolbox, registre, plan HSE)

Tasks:
- [ ] **Audit first** and show me a short report: schema, the 3 existing courses Animateur/Supervisor/Responsable (modules, lessons, quizzes, enrollments, attestations, real vs test data), the standalone SST and Incendie courses. Propose how to reuse existing lessons inside M1..M6 (copy, never move) and wait for my approval of the mapping
- [ ] Migration + idempotent seed (`--dry-run` first): sections "Formation HSE", "Formations entreprises", "Énergie solaire", "Langues"
- [ ] Course **"Formation HSE complète"** as DRAFT with the 7 modules, weeks, hours, topics and info items from section 2, and the 3 certificate types
- [ ] The 3 old courses: `isListedStandalone=false`, old URLs redirect to the new course page; existing enrollments and attestations stay valid and visible to their students. The job titles Animateur/Supervisor/Responsable stay untouched in Recrutement
- [ ] Mark the company trainings (Incendie, Espace confiné, Travail en hauteur, Risque électrique, LOTO, ISO...) as `audience=COMPANY`. If standalone SST/Incendie overlap with M4/M5, propose reuse and wait for my choice
- [ ] Seed **Énergie solaire** as DRAFT with a suggested outline, editable by admin: market and opportunities; PV technical basics; site safety (work at height, electrical risk); Moroccan regulatory framework (**placeholders, content to be validated by me/an expert**); creating the company (legal form, business plan, financing); selling and following a project (quote, installation, maintenance)
- [ ] Seed **Langues → Anglais** as DRAFT with levels (Débutant, Intermédiaire, Avancé), `contentLanguage=en`
- [ ] Admin: CRUD for sections; course form with the new fields; module editor (code, weeks, hours, topics); certificate type editor (names, required modules, exam/practical flags); practical validation screen (per student); resources upload
- [ ] **Certificate issuing per certificate type:** extend the existing generator (keep pdfkit + Amiri, AR/FR) so a student can earn up to 3 certificates from the same course; the server checks required modules, exam and practical validation; unique certificate numbers; the student certificates page lists them with what is still missing for each; same security as today (own certificates only)
- [ ] Public program page (`/formations/hse-complete` or similar), all content from the DB: hero stats (durée, heures par semaine, total heures), the 3 certificates, module timeline (code, weeks, hours, topics), "Pour qui ?", "Vous recevez", enroll CTA (offering the Online / Présentiel choice once Phase 1D exists)
- [ ] "Modèles de documents HSE": downloadable only by enrolled students, secure route
- [ ] "Accompagnement vers l'emploi": after the HSE certificate, one-click create/update of the student's candidate profile in the existing CVthèque, and an admin filter "diplômés Formation HSE"
- [ ] `/formations` with audience switch (Particuliers / Entreprises) and section filters; one page per section (Entreprises, Énergie solaire, Langues)
- [ ] Playwright: program page shows 7 modules and 72 h; 3 certificate types; HSE certificate NOT issued before required modules + exam; SST certificate needs practical validation; old course URL redirects; an old attestation still downloads; resources only for enrolled; company/solar/english sections appear only when published; cleanup

### PHASE 1D: Attendance mode (Online or Présentiel) and sessions

Decision from the owner: the training is **hybrid, and each student chooses Online or Présentiel** at enrollment. Each course declares which modes it allows (Formation HSE complète: both; solar and English: online only unless I say otherwise; company trainings: présentiel).

Prisma (indicative; audit first, then propose the smallest change):
- `Enrollment` gets `attendanceMode` (`ONLINE|ONSITE`) and nullable `sessionId`
- `CoursePrice` per course and mode (priceOnline, priceOnsite; may be equal or free), editable by admin
- `CourseSession` (courseId, mode `ONSITE|ONLINE_LIVE`, startDate, endDate, weekly schedule generated from sessionsPerWeek x hoursPerSession, city/address/map link or meeting link, capacity for onsite, instructor, status `OPEN|FULL|CLOSED|COMPLETED`)
- `PracticalSession` (courseId, certificateTypeId, date, place, capacity) for the in-person practical parts (SST role plays, real extinguishing exercise); attendance feeds the existing `PracticalValidation`

Tasks:
- [ ] Enrollment step: the student picks **Online** or **Présentiel**; each option shows its price, and for Présentiel the city and next open sessions with seats left. Prices and seat availability are checked server-side
- [ ] Online students: full access to the platform content (lessons, quizzes, resources) at their own pace; optional live remote sessions if admin creates `ONLINE_LIVE` sessions
- [ ] Présentiel students: assigned to a session with a schedule and capacity; same platform content as a complement (resources, quizzes, certificates)
- [ ] **Practical parts for online students (CONFIRMED by the owner):** the SST and Incendie certificates are in-person only. An online student must attend an in-person practical session, no remote assessment is accepted. The HSE certificate can be earned fully online. Show this clearly before enrollment and in the student dashboard, and block the issuing of these two certificates until an admin has validated the in-person attendance
- [ ] Student pages: "Mes séances" (calendar), booking a practical session, what is still missing for each certificate
- [ ] Admin: session CRUD with capacity and status, enrollments filtered by mode and session, attendance sheet per session, practical session attendance → practical validation, switching a student's mode (admin only)
- [ ] Email on enrollment (schedule, place or link); reminder emails optional (ask me first); waiting list optional (ask me first)
- [ ] Program page and homepage highlight show both options and the next session dates, from the DB
- [ ] Playwright: enroll online; enroll présentiel with capacity; full session rejected; price tampering rejected; online student cannot get SST/Incendie certificates without practical attendance; admin attendance unlocks the certificate; cleanup (`@test.local`)

### PHASE 1C: Company trainings: quote requests

- [ ] Prisma `TrainingQuoteRequest`: courseId nullable, companyName, ICE (optional), contactName, email, phone, city, participants, preferredFormat (`ON_SITE|AT_CENTER|ONLINE`), preferredDates (text), message, status (`NEW|CONTACTED|QUOTED|WON|LOST`), adminNotes, createdAt
- [ ] Course page for `audience=COMPANY`: button **"Demander un devis"** instead of a plain enroll; validated form, honeypot, rate limit
- [ ] Admin page "Demandes de devis formation": list, filters, status changes, notes, email notification (reuse the existing email system)
- [ ] Optional (ask me first): group enrollment, a company admin enrolling N employees
- [ ] Playwright for the request flow and admin handling

### PHASE 2B: Boutique: cart and orders for individuals

Prisma:
- `Product` gets: `salesMode` (`CART|QUOTE|BOTH`), `priceIndividual` (TTC), `stock` nullable, `minQuoteQty` nullable
- `Cart`, `CartItem` (user or guest token, buyerType), `Order`, `OrderItem` (price snapshot), `ShippingZone` (city/zone, fee, free threshold, admin-managed), payment method settings

Tasks:
- [ ] Cart works for guests (token in cookie) and merges into the user's cart at login
- [ ] UI: "Ajouter au panier" on product cards and pages, header cart icon with count, cart drawer, `/panier`, `/commande` (checkout), `/commande/[token]` (confirmation)
- [ ] Guest checkout allowed (name, phone, city, address); phone is the main contact
- [ ] Payment methods (admin-configurable): cash on delivery, bank transfer; online payment is a LATER optional step (ask me before choosing a provider)
- [ ] Server computes totals from the DB (price, VAT configurable, shipping zone); stock decremented in a transaction; out-of-stock handled
- [ ] Order statuses: `PENDING → CONFIRMED → PREPARING → SHIPPED → DELIVERED / CANCELLED`
- [ ] Admin "Commandes": list, filters, detail, status update, internal notes, simple printable order/delivery slip; email on new order and on status change
- [ ] Orders readable only by their owner (or the guest token) and admins
- [ ] Playwright: guest order, logged-in order, stock limit, price tampering rejected, admin status change, cleanup (`@test.local`)

### PHASE 2C: Boutique: quote basket for companies (same cart engine)

- [ ] In the cart, a switch **"Particulier / Entreprise"**: Particulier → "Commander" (Phase 2B); Entreprise → "Demander un devis"
- [ ] Company form: company name, ICE (optional), contact, phone, email, city, message, delivery needs
- [ ] The request creates a quote in the EXISTING admin quotes module (the "Offres/Devis" page); do not build a parallel system. Show me how it maps before coding
- [ ] Admin answers with prices and status, PDF/email (reuse what exists)
- [ ] Products with `salesMode=QUOTE` never show a direct buy button; `CART` never shows "devis"; `BOTH` shows the switch
- [ ] Playwright: company quote flow, mode restrictions per product, admin sees the quote

### PHASE 4B: Homepage and navigation

- [ ] Entry points: **Particuliers** (Formation HSE complète, Énergie solaire, Langues, Boutique) and **Entreprises** (Formations entreprises, Devis, Recrutement)
- [ ] Homepage highlight for Formation HSE complète built from DB values (durée, heures, nombre de certificats)
- [ ] Sections editable from the Homepage Builder (Phase 4 of the main file); navigation shows only published sections; cart icon visible everywhere
- [ ] Playwright smoke tests for the new homepage sections and navigation

## 6. Execution order

`Phase 1 (main) → 1B → 1D → 1C → Phase 2 (main) → 2B → 2C → Phase 3 (main) → Phase 4 (main) → 4B → Phase 5 (main)`

Do not start a phase before the previous one is verified by MY command output.

## 7. Defaults (do not ask unless blocked)

- Currency MAD, VAT rate configurable (default 20%), prices shown TTC for individuals and HT for companies.
- New solar and English courses are created as DRAFT; I fill the content from the admin.
- Online card payment is out of scope until I choose a provider.
- Training prices per mode are set by admin in the DB; no price is hardcoded.
- All new admin pages follow the existing admin layout, AR/FR, RTL.

## Progress log

_(Agent: add a dated entry after each phase: what was done, files changed, migrations added, test counts from my runs, open points.)_

- Phase 1B: not started
- Phase 1D: not started
- Phase 1C: not started
- Phase 2B: not started
- Phase 2C: not started
- Phase 4B: not started
