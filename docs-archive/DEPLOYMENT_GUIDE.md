# HSE BRIDGE — Deployment Guide

**Version**: 1.0.0  
**Last Updated**: 2026-11-02  
**Status**: Production Ready

---

## 📋 Pre-Deployment Checklist

Before deploying to production, verify all these items:

### 1. Code Quality
```bash
# All tests must pass
npx playwright test --project=chromium

# Build must succeed
npm run build

# i18n keys must be in sync (0 divergence)
npx tsx scripts/check-translation-keys.ts

# No TypeScript errors
npx tsc --noEmit
```

**Expected results**:
- ✅ 103+ tests passing
- ✅ Build generates 52+ routes
- ✅ 387+ keys in perfect FR/AR sync
- ✅ 0 TypeScript errors

### 2. Environment Variables
- ✅ All required env vars documented in `.env.example`
- ✅ Strong `JWT_SECRET` (not "change-me")
- ✅ Database URLs configured (pooled + direct)
- ✅ SMTP configured (or console logging accepted)
- ✅ Video provider selected (LOCAL/VDOCIPHER/BUNNY)

### 3. Security Review
- ✅ No secrets in code or git
- ✅ All `/admin/*` routes protected by middleware
- ✅ File uploads validated by magic bytes
- ✅ CVs stored outside `public/` directory
- ✅ Video tokens expire after 30 minutes
- ✅ Passwords hashed with bcrypt (12 rounds)

### 4. Database
- ✅ Schema matches `prisma/schema.prisma`
- ✅ Seed data ready (`seed.mjs`, `seed-boutique.ts`, `seed-recrutement.ts`)
- ✅ Backups configured
- ✅ Connection pooling enabled

---

## 🚀 Deployment Options

### Option A: Vercel (Recommended for Next.js)

**Pros**: Native Next.js support, automatic deployments, edge functions, free SSL  
**Cons**: Requires serverless-compatible database (Neon, PlanetScale, Supabase)

#### Steps:

1. **Push to GitHub**:
   ```bash
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```

2. **Import to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Select "Next.js" framework preset

3. **Configure Environment Variables**:
   ```
   DATABASE_URL=postgresql://...@...amazonaws.com:5432/hse_bridge?pgbouncer=true
   DIRECT_URL=postgresql://...@...amazonaws.com:5432/hse_bridge
   JWT_SECRET=<generate-strong-secret>
   APP_URL=https://your-domain.com
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   VIDEO_PROVIDER=local
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=noreply@your-domain.com
   SMTP_PASS=<app-password>
   SMTP_FROM=noreply@your-domain.com
   ADMIN_EMAIL=admin@your-domain.com
   ```

4. **Deploy**:
   - Click "Deploy"
   - Vercel builds and deploys automatically
   - Custom domain: Settings → Domains → Add your domain

5. **Post-Deployment**:
   ```bash
   # Run migrations (if using Prisma Migrate in production)
   # Or use db push for initial schema
   npx prisma db push
   
   # Seed initial data
   npm run db:seed
   npx tsx prisma/seed-boutique.ts
   npx tsx prisma/seed-recrutement.ts
   ```

---

### Option B: Railway

**Pros**: PostgreSQL included, simple setup, environment management  
**Cons**: Paid service, less edge optimization than Vercel

#### Steps:

1. **Create Railway Account**: [railway.app](https://railway.app)

2. **New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your repository

3. **Add PostgreSQL**:
   - Click "+ New"
   - Select "Database" → "PostgreSQL"
   - Railway auto-generates `DATABASE_URL`

4. **Configure Environment Variables**:
   ```
   # Railway provides DATABASE_URL automatically
   DIRECT_URL=${{Postgres.DATABASE_URL}}
   JWT_SECRET=<generate-strong-secret>
   APP_URL=${{RAILWAY_PUBLIC_DOMAIN}}
   NEXT_PUBLIC_APP_URL=${{RAILWAY_PUBLIC_DOMAIN}}
   VIDEO_PROVIDER=local
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=noreply@your-domain.com
   SMTP_PASS=<app-password>
   SMTP_FROM=noreply@your-domain.com
   ADMIN_EMAIL=admin@your-domain.com
   ```

5. **Deploy**:
   - Railway auto-deploys on push to main
   - Custom domain: Settings → Networking → Custom Domain

6. **Database Setup**:
   - Open PostgreSQL service → Connect
   - Run: `npx prisma db push`
   - Run seeds as above

---

### Option C: DigitalOcean App Platform

**Pros**: Full control, managed Kubernetes, PostgreSQL included  
**Cons**: More configuration, higher cost

#### Steps:

1. **Create App**:
   - Go to [DigitalOcean](https://cloud.digitalocean.com)
   - Apps → Create App
   - Connect GitHub repository

2. **Add Managed Database**:
   - Resources → Add Resource → Database
   - Select PostgreSQL
   - Copy connection string

3. **Configure App**:
   - Environment: Production
   - Build Command: `npm run build`
   - Run Command: `npm start`
   - HTTP Port: 3000

4. **Add Environment Variables** (as above)

5. **Deploy**: App builds and deploys automatically

---

### Option D: VPS (Ubuntu Server)

**Pros**: Full control, predictable pricing, no vendor lock-in  
**Cons**: Manual setup, you manage everything

#### Requirements:
- Ubuntu 22.04 LTS
- Node.js 18+
- PostgreSQL 14+
- Nginx (reverse proxy)
- PM2 (process manager)

#### Full VPS Setup:

```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# 4. Create database
sudo -u postgres psql
CREATE DATABASE hse_bridge;
CREATE USER hse_user WITH ENCRYPTED PASSWORD 'strong_password';
GRANT ALL PRIVILEGES ON DATABASE hse_bridge TO hse_user;
\q

# 5. Install PM2 globally
sudo npm install -g pm2

# 6. Clone and setup application
cd /var/www
sudo git clone <your-repo-url> hse-bridge
cd hse-bridge
sudo chown -R $USER:$USER /var/www/hse-bridge
npm install

# 7. Create .env file
nano .env
# Paste your production environment variables
# Save with Ctrl+X, Y, Enter

# 8. Setup database
npx prisma db push
npm run db:seed
npx tsx prisma/seed-boutique.ts
npx tsx prisma/seed-recrutement.ts

# 9. Build application
npm run build

# 10. Start with PM2
pm2 start npm --name "hse-bridge" -- start
pm2 save
pm2 startup

# 11. Install and configure Nginx
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/hse-bridge

# Paste this configuration:
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    client_max_body_size 10M;
}

# 12. Enable site and restart Nginx
sudo ln -s /etc/nginx/sites-available/hse-bridge /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 13. Install SSL certificate (Let's Encrypt)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 14. Setup automatic SSL renewal
sudo systemctl enable certbot.timer
```

#### VPS Maintenance:

```bash
# View logs
pm2 logs hse-bridge

# Restart app
pm2 restart hse-bridge

# Update application
cd /var/www/hse-bridge
git pull origin main
npm install
npm run build
pm2 restart hse-bridge

# Database backup
pg_dump -U hse_user -h localhost hse_bridge > backup_$(date +%Y%m%d).sql

# Restore backup
psql -U hse_user -h localhost hse_bridge < backup_20261102.sql
```

---

## 🔐 Environment Variables Reference

### Required Variables

```bash
# Database (Required)
DATABASE_URL="postgresql://user:pass@host:5432/db?schema=public"
DIRECT_URL="postgresql://user:pass@host:5432/db?schema=public"

# JWT Authentication (Required)
JWT_SECRET="your-very-long-random-secret-min-32-chars"

# Application URLs (Required)
APP_URL="https://your-domain.com"
NEXT_PUBLIC_APP_URL="https://your-domain.com"
```

### Optional Variables

```bash
# Video Provider (default: local)
VIDEO_PROVIDER="local"                    # local | vdocipher | bunny
VIDEO_PROVIDER_API_KEY=""                 # Required for Bunny/VdoCipher
VIDEO_PROVIDER_LIBRARY_ID=""              # Required for VdoCipher

# Email Notifications (optional, logs to console if not set)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"                       # "true" for port 465
SMTP_USER="noreply@your-domain.com"
SMTP_PASS="your-app-password"
SMTP_FROM="HSE BRIDGE <noreply@your-domain.com>"
ADMIN_EMAIL="admin@your-domain.com"

# Environment
NODE_ENV="production"
```

### Generating Strong JWT_SECRET

```bash
# Option 1: OpenSSL
openssl rand -base64 32

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Option 3: Online (use once, don't reuse)
# https://generate-secret.vercel.app/32
```

---

## 📧 SMTP Configuration Examples

### Gmail
```bash
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="<app-password>"              # Generate at: https://myaccount.google.com/apppasswords
```

### SendGrid
```bash
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="apikey"
SMTP_PASS="<your-sendgrid-api-key>"
```

### Mailgun
```bash
SMTP_HOST="smtp.mailgun.org"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="<postmaster@your-domain.mailgun.org>"
SMTP_PASS="<your-mailgun-password>"
```

### Office 365
```bash
SMTP_HOST="smtp.office365.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@your-domain.com"
SMTP_PASS="<your-password>"
```

---

## 🎥 Video Provider Setup

### Option 1: Local (Development/Testing)
```bash
VIDEO_PROVIDER="local"
# No API key required
# Videos referenced by local URLs
```

### Option 2: Bunny.net (Recommended for Production)
```bash
VIDEO_PROVIDER="bunny"
VIDEO_PROVIDER_API_KEY="<your-bunny-api-key>"
VIDEO_PROVIDER_LIBRARY_ID="<your-library-id>"
```

**Setup**:
1. Create account at [bunny.net](https://bunny.net)
2. Create Video Library (Stream)
3. Get API key from Account → API
4. Get Library ID from Video → Libraries

### Option 3: VdoCipher
```bash
VIDEO_PROVIDER="vdocipher"
VIDEO_PROVIDER_API_KEY="<your-vdocipher-api-key>"
```

**Setup**:
1. Create account at [vdocipher.com](https://vdocipher.com)
2. Get API key from Dashboard → API Keys

---

## 🗄️ Database Management

### Connection Pooling

For production, use connection pooling to handle concurrent requests:

**Neon (Serverless Postgres)**:
```bash
# Pooled connection (for app)
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/db?pgbouncer=true"

# Direct connection (for migrations)
DIRECT_URL="postgresql://user:pass@ep-xxx.neon.tech/db"
```

**PgBouncer (Self-hosted)**:
```bash
# Install PgBouncer
sudo apt install pgbouncer

# Configure /etc/pgbouncer/pgbouncer.ini
[databases]
hse_bridge = host=127.0.0.1 port=5432 dbname=hse_bridge

[pgbouncer]
listen_port = 6432
listen_addr = 127.0.0.1
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 100
default_pool_size = 20

# Use pooled connection
DATABASE_URL="postgresql://user:pass@localhost:6432/hse_bridge"
DIRECT_URL="postgresql://user:pass@localhost:5432/hse_bridge"
```

### Backups

```bash
# Manual backup
pg_dump -U user -h host -p 5432 hse_bridge > backup_$(date +%Y%m%d_%H%M%S).sql

# Automated daily backups (cron)
0 2 * * * pg_dump -U user -h localhost hse_bridge > /backups/hse_$(date +\%Y\%m\%d).sql

# Keep only last 7 days
find /backups -name "hse_*.sql" -mtime +7 -delete
```

### Restore

```bash
# Restore from backup
psql -U user -h host -p 5432 hse_bridge < backup_20261102.sql

# Or with Prisma
npx prisma db push --force-reset
psql -U user -h host -p 5432 hse_bridge < backup_20261102.sql
```

---

## 📊 Monitoring & Logging

### Application Logs

**Vercel**:
- Dashboard → Project → Functions → View Logs
- Real-time streaming available

**Railway**:
- Dashboard → Deployments → View Logs
- Click "View Logs" on active deployment

**VPS with PM2**:
```bash
# Real-time logs
pm2 logs hse-bridge

# Last 100 lines
pm2 logs hse-bridge --lines 100

# Error logs only
pm2 logs hse-bridge --err

# Save logs to file
pm2 logs hse-bridge > app.log
```

### Database Monitoring

```sql
-- Active connections
SELECT count(*) FROM pg_stat_activity WHERE datname = 'hse_bridge';

-- Long-running queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes';

-- Database size
SELECT pg_size_pretty(pg_database_size('hse_bridge'));

-- Table sizes
SELECT relname AS table_name, pg_size_pretty(pg_total_relation_size(relid))
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC;
```

### Health Check Endpoint

Create `src/app/api/health/route.ts`:
```typescript
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        database: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 503 }
    );
  }
}
```

Then monitor: `curl https://your-domain.com/api/health`

---

## 🔒 Security Hardening

### 1. Rate Limiting

Add rate limiting middleware (optional, production enhancement):

```bash
npm install @upstash/ratelimit @upstash/redis
```

```typescript
// src/middleware.ts (add to existing middleware)
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

// Add to middleware function
const ip = request.ip ?? '127.0.0.1';
const { success } = await ratelimit.limit(ip);
if (!success) {
  return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
}
```

### 2. Security Headers

Add to `next.config.ts`:
```typescript
const nextConfig = {
  // ... existing config
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};
```

### 3. HTTPS Only

**Vercel/Railway**: Automatic

**VPS**: Certbot (shown above) + Nginx redirect:
```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 🎯 Performance Optimization

### 1. Database Indexes

Already defined in `schema.prisma`:
```prisma
@@index([slug])
@@index([isPublished])
@@index([userId])
```

### 2. Next.js Image Optimization

Images are optimized automatically via `next/image`.

For external images (Unsplash, etc.), add domains to `next.config.ts`:
```typescript
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'images.unsplash.com',
    },
  ],
},
```

### 3. Caching

**Static pages**: Pre-rendered at build time  
**Dynamic pages**: Cached at CDN edge (Vercel/Railway)  
**API routes**: Add `revalidate` for ISR

---

## 🧪 Post-Deployment Testing

After deployment, verify all critical flows:

### 1. Authentication
- [ ] Register new student account
- [ ] Login as student
- [ ] Login as admin
- [ ] Logout

### 2. Formation LMS
- [ ] Browse course catalog
- [ ] Enroll in course
- [ ] Watch lesson (video plays)
- [ ] Complete all lessons
- [ ] Take quiz
- [ ] Download certificate PDF

### 3. Boutique EPI/EPC
- [ ] Browse categories
- [ ] View product details
- [ ] Submit quote request
- [ ] Admin: receive email notification
- [ ] Admin: manage quote pipeline

### 4. Recrutement HSE
- [ ] Submit candidate profile + CV
- [ ] Submit employer request
- [ ] Admin: receive email notifications
- [ ] Admin: view CVthèque
- [ ] Admin: post job
- [ ] Admin: manage applications

### 5. i18n & RTL
- [ ] Switch to Arabic
- [ ] Verify RTL layout
- [ ] Navigate pages in Arabic
- [ ] Switch back to French

---

## 🆘 Troubleshooting

### Build Fails

**Error**: `Module not found`
```bash
# Solution: Clear cache and reinstall
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

**Error**: `Prisma Client not generated`
```bash
# Solution: Generate Prisma Client
npx prisma generate
npm run build
```

### Database Connection Fails

**Error**: `Can't reach database server`
```bash
# Check connection string
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Verify firewall/security groups allow connection
# Verify IP whitelist (for managed databases)
```

### Video Player Not Working

**Error**: Videos don't play
- Check `VIDEO_PROVIDER` is set correctly
- For Bunny: verify API key and Library ID
- Check browser console for errors
- Verify video token generation (30min expiry)

### Email Not Sending

**Error**: SMTP connection refused
```bash
# Test SMTP connection
telnet smtp.gmail.com 587

# Verify credentials
# Gmail: Check App Password (not account password)
# SendGrid: Check API key validity
```

### PDF Certificates Blank (Arabic Names)

**Issue**: Arabic text missing from certificates
```bash
# Solution: Install Amiri font
# Download from: https://fonts.google.com/specimen/Amiri
# Place Amiri-Regular.ttf in: assets/fonts/
# See: assets/README.md
```

---

## 📞 Support & Maintenance

### Regular Maintenance Tasks

**Weekly**:
- [ ] Check application logs for errors
- [ ] Monitor database size/performance
- [ ] Verify email notifications working

**Monthly**:
- [ ] Update dependencies: `npm update`
- [ ] Review and rotate JWT_SECRET (if compromised)
- [ ] Check SSL certificate expiry (auto-renewed by Certbot)
- [ ] Database backup verification

**Quarterly**:
- [ ] Security audit
- [ ] Performance review
- [ ] User feedback review

### Updating the Application

```bash
# 1. Pull latest changes
git pull origin main

# 2. Install new dependencies
npm install

# 3. Run database migrations (if any)
npx prisma db push

# 4. Rebuild
npm run build

# 5. Restart application
# Vercel/Railway: automatic on git push
# VPS: pm2 restart hse-bridge
```

---

## 📝 Final Checklist

Before going live:

- [ ] All environment variables set
- [ ] Database initialized and seeded
- [ ] SSL certificate installed
- [ ] Domain DNS configured
- [ ] Email notifications tested
- [ ] Admin account created (`admin@qhse.local` → change email/password!)
- [ ] All 3 pillars tested (Formation, Boutique, Recrutement)
- [ ] Backups configured
- [ ] Monitoring set up
- [ ] Documentation reviewed
- [ ] Team trained on admin interface

---

## 🎉 Launch Day

1. **Final smoke test**: Test all critical flows
2. **Announce**: Send announcement email to stakeholders
3. **Monitor**: Watch logs for first 24 hours
4. **Support**: Be ready to address user questions
5. **Iterate**: Collect feedback and plan improvements

---

**Platform**: HSE BRIDGE v1.0.0  
**Deployed**: 2026-11-02  
**Status**: Production Ready ✅

For questions or issues, consult:
- `CLAUDE.md` — Development guide
- `PROGRESS.md` — Complete development history
- `README.md` — Project overview
- `TEST_FIXES_2026-11-02.md` — Test suite details
