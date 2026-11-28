# HSE BRIDGE — Formation • Boutique • Recrutement

**HSE BRIDGE** est une plateforme web complète pour la formation HSE, la vente d'équipements EPI/EPC, et le recrutement de professionnels HSE.

## 🎯 Vue d'ensemble

Cette plateforme intègre trois piliers métier indépendants :

### 1. 📚 Formation LMS
- Catalogue de cours HSE avec contenu multimédia
- Système d'inscription et de progression des étudiants
- Lecteur vidéo sécurisé avec contrôle de vitesse et raccourcis clavier
- Quiz d'évaluation avec minuteur et navigation par questions
- Génération automatique de certificats PDF
- Tableau de bord étudiant avec suivi de progression

### 2. 🛒 Boutique EPI/EPC
- 10 catégories de produits pré-configurées (casques, gants, chaussures, etc.)
- Gestion complète des produits (CRUD) avec galerie d'images
- Spécifications techniques et certifications
- Pages publiques : catalogue, catégories, détails produits
- Système de demande de devis (formulaire → pipeline admin)
- Pipeline de devis à 5 statuts : NOUVEAU → CONTACTÉ → DEVISÉ → GAGNÉ/PERDU

### 3. 💼 Recrutement HSE
- Double formulaire public : candidats + employeurs
- Téléchargement sécurisé de CV (validation PDF, stockage hors public/)
- Gestion des offres d'emploi (bilingue FR/AR)
- CVthèque avec actions de contact rapide
- Suivi des candidatures (pipeline à 5 statuts)
- Boîte de réception pour demandes employeurs

## 🌍 Fonctionnalités transversales

- ✅ **Bilingue FR/AR** : 387+ clés de traduction, support RTL complet
- ✅ **Authentification JWT** : système custom avec rôles (STUDENT/ADMIN)
- ✅ **Notifications email** : bienvenue, inscriptions, alertes admin
- ✅ **Tableau de bord admin** : statistiques temps réel pour les 3 piliers
- ✅ **Paramètres du site** : coordonnées de contact, réseaux sociaux
- ✅ **Responsive mobile** : layouts adaptés avec support RTL
- ✅ **Design system HSE** : palette de couleurs de marque cohérente

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+ et npm
- PostgreSQL 14+
- Git

### Installation

```bash
# 1. Cloner le dépôt
git clone <repo-url>
cd online-course-platform

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos credentials PostgreSQL

# 4. Initialiser la base de données
npx prisma db push
npx prisma generate

# 5. Seeder les données de base
npm run db:seed                              # Utilisateurs test
npx tsx prisma/seed-boutique.ts              # 10 catégories EPI/EPC
npx tsx prisma/seed-recrutement.ts           # Domaines HSE

# 6. Démarrer le serveur de développement
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 🔑 Comptes de test

Après avoir exécuté `npm run db:seed` :

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | `admin@qhse.local` | `Admin123!` |
| Étudiant | `student@qhse.local` | `Student123!` |

## 📁 Structure du projet

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Pages d'authentification
│   ├── (dashboard)/              # Zones protégées (admin/student)
│   ├── api/                      # Route Handlers (API REST)
│   ├── boutique/                 # Pages publiques Boutique
│   ├── courses/                  # Pages publiques Formation
│   ├── recrutement/              # Page publique Recrutement
│   └── layout.tsx                # Layout racine (i18n, settings)
├── components/
│   ├── admin/                    # Composants admin (sidebar, tables, etc.)
│   ├── public/                   # Composants publics (header, footer, etc.)
│   └── icons/                    # Icônes SVG inline
├── lib/
│   ├── i18n/                     # Système de traduction (FR/AR)
│   ├── auth-server.ts            # Authentification JWT
│   ├── authorization.ts          # Contrôle d'accès
│   ├── db.ts                     # Client Prisma
│   ├── email.ts                  # Service email (nodemailer)
│   ├── certificate-generator.ts  # Génération PDF (pdfkit)
│   └── video-security.ts         # Tokens vidéo
prisma/
├── schema.prisma                 # Modèle de données (15 models)
├── seed.mjs                      # Seed utilisateurs
├── seed-boutique.ts              # Seed catégories produits
└── seed-recrutement.ts           # Seed domaines HSE
tests/
├── boutique-e2e.spec.ts          # 28 tests Boutique
├── recrutement-e2e.spec.ts       # 22 tests Recrutement
└── quiz-certificates-e2e.spec.ts # 11 tests Quiz/Certificats
```

## 🛠️ Commandes principales

```bash
# Développement
npm run dev                       # Démarrer Next.js (:3000)

# Build & vérification
npm run build                     # Build production (+ tsc check)
npm run lint                      # ESLint

# Base de données
npx prisma db push                # Pousser les changements de schéma
npx prisma generate               # Régénérer le client Prisma
npm run db:seed                   # Seeder utilisateurs test
npx tsx prisma/seed-boutique.ts   # Seeder catégories EPI/EPC

# Tests E2E (Playwright)
npm run test:e2e                  # Tous les tests (headless)
npm run test:e2e:headed           # Avec navigateur visible
npm run test:e2e:debug            # Mode debug pas-à-pas
npm run test:ui                   # UI Playwright

# Tests spécifiques
npx playwright test tests/boutique-e2e.spec.ts       # 28 tests Boutique
npx playwright test tests/recrutement-e2e.spec.ts    # 22 tests Recrutement
npx playwright test tests/quiz-certificates-e2e.spec.ts # 11 tests Quiz

# Vérification traduction
npx tsx scripts/check-translation-keys.ts # Doit être à 0 divergence FR/AR
```

> ⚠️ **Avant de commit** : `npm run build` et `npx tsx scripts/check-translation-keys.ts` doivent passer.

## 🌐 Variables d'environnement

Créez un fichier `.env` à la racine du projet :

```bash
# Base de données (REQUISES)
DATABASE_URL="postgresql://user:pass@localhost:5432/hse_bridge?schema=public"
DIRECT_URL="postgresql://user:pass@localhost:5432/hse_bridge?schema=public"

# JWT (REQUIS)
JWT_SECRET="votre-secret-jwt-tres-long-et-aleatoire"

# Application (REQUISES)
APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Vidéo (OPTIONNELLES — par défaut: local)
VIDEO_PROVIDER="local"              # local | vdocipher | bunny
VIDEO_PROVIDER_API_KEY=""           # Requis pour Bunny/VdoCipher
VIDEO_PROVIDER_LIBRARY_ID=""

# Email (OPTIONNEL — logs console si absent)
SMTP_HOST=""                        # ex: smtp.gmail.com
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM="noreply@hse-bridge.com"
ADMIN_EMAIL="admin@hse-bridge.com" # Reçoit les notifications admin

# Environnement
NODE_ENV="development"
```

## 🧪 Tests E2E

### Suite de tests critique (61 tests)

| Fichier | Tests | Couverture |
|---------|-------|------------|
| `boutique-e2e.spec.ts` | 28 | CRUD produits, pages publiques, pipeline devis, i18n/RTL |
| `recrutement-e2e.spec.ts` | 22 | Admin CRUD jobs, formulaires publics, sécurité CV, pipeline |
| `quiz-certificates-e2e.spec.ts` | 11 | Création quiz, passage étudiant, téléchargement PDF, sécurité |

**Tous les tests passent** ✅ (vérifié 2026-11-01)

### Exécuter les tests

```bash
# Tous les tests critiques
npx playwright test tests/boutique-e2e.spec.ts tests/recrutement-e2e.spec.ts tests/quiz-certificates-e2e.spec.ts

# Avec navigateur visible
npm run test:e2e:headed

# Mode debug
npm run test:e2e:debug
```

## 📦 Modèle de données

15 modèles Prisma couvrant les 3 piliers :

### Formation
- `User`, `Course`, `Module`, `Lesson`, `Enrollment`, `LessonProgress`
- `Quiz`, `QuizQuestion`, `QuizAttempt`, `Attestation`

### Boutique
- `ProductCategory`, `Product`, `QuoteRequest`, `QuoteRequestItem`

### Recrutement
- `JobPosting`, `CandidateProfile`, `Application`, `EmployerRequest`

### Système
- `VideoAccessToken`, `SiteSetting`

Voir `prisma/schema.prisma` pour les détails complets.

## 🔒 Sécurité

- ✅ **Authentification JWT** : tokens HttpOnly, HS256, TTL 7 jours
- ✅ **Middleware** : protection routes `/admin/*`, `/student/*`, `/dashboard/*`
- ✅ **Autorisation** : vérifications rôles côté serveur (`requireRole`, `requireStudentEnrollment`)
- ✅ **Uploads sécurisés** : validation magic bytes (pas seulement MIME), 2MB cap
- ✅ **CVs hors public/** : stockés dans `uploads/cvs/`, servis via route authentifiée admin
- ✅ **Tokens vidéo** : expiration 30 minutes, vérifiés côté serveur
- ✅ **Secrets** : `.env` dans `.gitignore`, pas de credentials en dur

## 📱 Support mobile & RTL

- **Responsive** : breakpoints Tailwind (sm/md/lg/xl)
- **RTL complet** : propriétés logiques CSS (`ps-*`, `pe-*`, `ms-*`, `me-*`)
- **Icônes directionnelles** : rotation conditionnelle en mode RTL
- **Numéros et pagination** : `dir="ltr"` pour préserver l'ordre des chiffres
- **Test AR** : Changez la langue sur n'importe quelle page, toute l'UI bascule

## 🎨 Design system

**Couleurs de marque HSE BRIDGE** :

| Token CSS | Valeur | Usage |
|-----------|--------|-------|
| `--hse-deep-green` | `#073022` | Primaire, boutons |
| `--hse-safety-yellow` | `#FDCD1A` | Accent, highlights |
| `--hse-logo-gold` | `#D9A51F` | Partenaire gradient |

**Utilities Tailwind** : `.text-hse-gradient`, `.bg-hse-gradient`, `.shadow-hse`

**Icônes** : Toutes les icônes sont des composants SVG inline dans `src/components/icons/HseIcons.tsx` (pas d'émojis, pas de bibliothèques externes).

## 📄 Génération de certificats PDF

Les certificats utilisent **pdfkit** avec support des polices arabes :

1. **Installation police arabe** :
   ```bash
   # Télécharger Amiri-Regular.ttf
   # Placer dans assets/fonts/Amiri-Regular.ttf
   ```

2. **Génération automatique** :
   - Étudiant complète un quiz avec score ≥ seuil
   - Attestation créée automatiquement en base
   - PDF généré à la demande lors du premier téléchargement
   - PDFs stockés dans `uploads/certificates/` (hors public/)

3. **Sécurité** :
   - Étudiants ne peuvent télécharger que leurs propres certificats
   - Route `/api/attestation/[id]/download` vérifie l'autorisation

Voir `assets/README.md` pour instructions d'installation de la police.

## 🚢 Déploiement production

### Checklist pré-déploiement

1. **Variables d'environnement** :
   - ✅ Définir `JWT_SECRET` fort (pas "change-me")
   - ✅ Configurer `DATABASE_URL` et `DIRECT_URL` (connexion poolée vs directe)
   - ✅ Définir `APP_URL` et `NEXT_PUBLIC_APP_URL` avec domaine production
   - ✅ Configurer SMTP pour emails (ou accepter logs console en dev)
   - ✅ Définir `ADMIN_EMAIL` pour notifications

2. **Base de données** :
   ```bash
   npx prisma db push          # Appliquer le schéma
   npx prisma generate         # Générer le client
   npm run db:seed             # Utilisateurs admin/student
   npx tsx prisma/seed-boutique.ts
   npx tsx prisma/seed-recrutement.ts
   ```

3. **Build** :
   ```bash
   npm run build               # Vérifier 0 erreurs
   npm start                   # Tester en mode production local
   ```

4. **Tests** :
   ```bash
   npm run test:e2e            # Tous les tests E2E
   ```

### Plateformes recommandées

- **Vercel** : Support Next.js natif, déploiement automatique
- **Railway** : PostgreSQL + Next.js dans un seul projet
- **DigitalOcean App Platform** : Conteneurs Docker avec PostgreSQL managée

## 📚 Documentation complète

- `CLAUDE.md` — Guide pour développeurs et agents Claude Code
- `AGENTS.md` — Note sur la version Next.js et guides internes
- `DOCS/PROGRESS.md` — Journal détaillé de développement (chronologie, décisions, changements de schéma)
- `FINAL_VERIFICATION_CHECKLIST.md` — Liste de vérification avant déploiement

## 🤝 Contribution

### Règles de développement

1. **i18n obligatoire** : Jamais de texte en dur, toujours via `useI18n()`
2. **RTL-first** : Propriétés logiques CSS uniquement (`ps-*`, `pe-*` jamais `pl-*`, `pr-*`)
3. **Schéma additif** : Prisma en mode ajout uniquement (pas de rename/drop)
4. **Tests avant commit** : `npm run build` + `npx tsx scripts/check-translation-keys.ts`
5. **Commits locaux** : Ne jamais push directement (branches de travail uniquement)

### Ajouter une clé de traduction

1. Ajouter à `src/lib/i18n/types.ts` (interface TypeScript)
2. Ajouter à `src/lib/i18n/locales/fr.ts` (traduction française)
3. Ajouter à `src/lib/i18n/locales/ar.ts` (traduction arabe)
4. Vérifier : `npx tsx scripts/check-translation-keys.ts` (doit être 0 divergence)

## 📞 Support

Pour toute question sur le projet ou problème de déploiement, consultez :
- `DOCS/PROGRESS.md` pour l'historique des décisions
- `CLAUDE.md` pour les conventions de code et commandes

## 📜 Licence

Propriétaire — HSE BRIDGE © 2026

---

**Version**: 1.0.0 (MVP complet — 3 piliers opérationnels)  
**Dernière mise à jour**: 2026-11-02  
**Statut**: ✅ Prêt pour déploiement staging
