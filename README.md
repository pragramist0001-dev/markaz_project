# IT Center Surxondaryo — Full-Stack Monorepo

> **Production-ready** platform combining the **IT Center website** with the **TechJobs** job/specialist portal.  
> Built with Node 20 · Express 5 · Prisma 5 · SQLite · Next.js 16 · TypeScript · Tailwind CSS 4.

[![CI/CD](https://github.com/YOUR_ORG/markaz_project/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/YOUR_ORG/markaz_project/actions/workflows/ci-cd.yml)
[![DevSecOps](https://github.com/YOUR_ORG/markaz_project/actions/workflows/devsecops.yml/badge.svg)](https://github.com/YOUR_ORG/markaz_project/actions/workflows/devsecops.yml)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Repository Structure](#repository-structure)
4. [Tech Stack](#tech-stack)
5. [Quick Start (Local Dev)](#quick-start-local-dev)
6. [Environment Variables](#environment-variables)
7. [Admin Panel Guide](#admin-panel-guide)
8. [TechJobs Portal Guide](#techjobs-portal-guide)
9. [Testing](#testing)
10. [Docker Compose Deploy](#docker-compose-deploy)
11. [Kubernetes Deploy](#kubernetes-deploy)
12. [CI/CD Pipeline](#cicd-pipeline)
13. [Security](#security)

---

## Project Overview

| Area | Description |
|------|-------------|
| **IT Center Website** | Corporate site — courses, mentors, blog, testimonials, lead capture → Telegram |
| **TechJobs Portal** | Job & specialist search — developers post profiles, employers post vacancies, apply & hire |
| **Admin Panel** | Unified dashboard split into *Asosiy Sayt* and *TechJobs* areas, managed via `select` switcher |

---

## Architecture

```
Browser ──► Nginx (port 80/443)
              │
              ├─► Next.js  (port 3000)  — SSR frontend
              │     └─► /api/*  rewrites ─► Express API (port 5000)
              └─► Express  (port 5000)  — REST API + file uploads
                    └─► Prisma ──► SQLite (WAL mode)
```

### DevSecOps Flow

```
git push ──► GitHub Actions
              ├─ CI: test → build → npm audit
              ├─ Security: Gitleaks → CodeQL → Trivy fs
              ├─ Docker: build → Trivy image → push GHCR
              └─ K8s: apply manifests → rollout
```

---

## Repository Structure

```
markaz_project/
├── apps/
│   ├── server/                # Express 5 + Prisma backend
│   │   ├── prisma/schema.prisma
│   │   ├── src/
│   │   │   ├── index.ts       # App entry — CORS, rate-limit, routes, shutdown
│   │   │   ├── db.ts          # SQLite WAL + Prisma init
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts    # JWT guard + portal-token blocker
│   │   │   │   └── security.ts # getJwtSecret, escapeHtml, rateLimiter, headers
│   │   │   └── routes/
│   │   │       ├── auth.ts    # Admin login (rate-limited)
│   │   │       ├── jobs.ts    # Developer/Employer/Vacancy/Application routes
│   │   │       ├── leads.ts   # Lead capture → Telegram (rate-limited)
│   │   │       ├── upload.ts  # Secure file upload (UUID names, MIME check)
│   │   │       ├── courses.ts
│   │   │       ├── mentors.ts
│   │   │       ├── blog.ts
│   │   │       └── testimonials.ts
│   │   ├── tests/             # Jest test suites (13 tests / 4 suites)
│   │   └── Dockerfile         # Multi-stage, non-root (UID 1001)
│   └── web/                   # Next.js 16 frontend
│       ├── app/
│       │   ├── page.tsx       # Home
│       │   ├── jobs/          # TechJobs portal pages
│       │   │   ├── page.tsx
│       │   │   ├── auth/page.tsx
│       │   │   ├── developer/page.tsx
│       │   │   └── employer/page.tsx
│       │   └── admin/         # Admin panel (all areas)
│       │       ├── page.tsx
│       │       ├── jobs/      # TechJobs admin sub-area
│       │       └── ...
│       └── Dockerfile         # Multi-stage standalone Next.js, non-root
├── deploy/nginx/nginx.conf    # Rate-limit zones, security headers
├── k8s/                       # Kubernetes manifests
├── .github/workflows/
│   ├── ci-cd.yml              # Test → Docker → K8s pipeline
│   └── devsecops.yml          # Gitleaks → CodeQL → Trivy security pipeline
├── docker-compose.yml
├── .env.example
├── DEPLOY.md
└── SECURITY.md
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20 LTS |
| Backend | Express 5, TypeScript 5 |
| ORM | Prisma 5 (SQLite, WAL mode) |
| Frontend | Next.js 16.3 (Turbopack, `output: "standalone"`) |
| Styling | Tailwind CSS 4 |
| Auth | JWT (jsonwebtoken) |
| Testing | Jest + ts-jest + supertest |
| Container | Docker (multi-stage), Docker Compose 3.8 |
| Orchestration | Kubernetes (k8s/) |
| Reverse Proxy | Nginx |
| CI/CD | GitHub Actions |
| Security | Gitleaks, CodeQL, Trivy, Dependabot |

---

## Quick Start (Local Dev)

### Prerequisites

- Node.js 20+
- npm 10+

### Steps

```bash
# 1. Clone
git clone https://github.com/YOUR_ORG/markaz_project.git
cd markaz_project

# 2. Install all workspace dependencies
npm install

# 3. Create backend .env
cp apps/server/.env.example apps/server/.env
# Edit apps/server/.env — set JWT_SECRET (min 32 chars), TG_BOT_TOKEN, TG_CHAT_ID

# 4. Push SQLite schema
npx prisma db push --schema=apps/server/prisma/schema.prisma

# 5. Start dev servers (two terminals)
npm --workspace=apps/server run dev   # http://localhost:5000
npm --workspace=apps/web   run dev   # http://localhost:3000
```

Open **http://localhost:3000** — the site is live.  
Admin: **http://localhost:3000/admin** (default: `admin` / `admin123`)

---

## Environment Variables

Create `apps/server/.env` from `.env.example`:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | SQLite path e.g. `file:./dev.db` |
| `JWT_SECRET` | ✅ | Secret key for JWT signing — **min 32 chars**, must be random in production |
| `PORT` | ❌ | Backend port (default `5000`) |
| `NODE_ENV` | ❌ | `development` / `production` / `test` |
| `CORS_ORIGINS` | ❌ | Comma-separated allowed origins (default `http://localhost:3000`) |
| `TG_BOT_TOKEN` | ❌ | Telegram Bot token for lead notifications |
| `TG_CHAT_ID` | ❌ | Telegram chat/group ID for lead notifications |
| `UPLOADS_DIR` | ❌ | Directory for uploaded files (default `./uploads`) |
| `ADMIN_INIT_USERNAME` | ❌ | Seed username on first run (default `admin`) |
| `ADMIN_INIT_PASSWORD` | ❌ | Seed password on first run (default `admin123`) — **change in production!** |

> **⚠️ Production**: Set `JWT_SECRET` to a cryptographically random 64-char string. The app will refuse to start if `JWT_SECRET` is shorter than 32 chars in production.

---

## Admin Panel Guide

Navigate to `/admin`. Use the **select dropdown** in the sidebar to switch between:

### Asosiy Sayt (IT Center site)

| Path | Description |
|------|-------------|
| `/admin` | Dashboard — statistics overview |
| `/admin/settings` | Site settings |
| `/admin/content` | Content management |
| `/admin/courses` | Add/edit/delete courses |
| `/admin/mentors` | Add/edit/delete mentors |
| `/admin/blog` | Blog posts |
| `/admin/testimonials` | Student testimonials |
| `/admin/leads` | Lead submissions |

### TechJobs Admin

| Path | Description |
|------|-------------|
| `/admin/jobs` | TechJobs dashboard |
| `/admin/jobs/vacancies` | Manage job vacancies |
| `/admin/jobs/developers` | Manage developer profiles |
| `/admin/jobs/employers` | Manage employer profiles |
| `/admin/jobs/applications` | Manage job applications |

**Default credentials**: `admin` / `admin123`  
> Change via `ADMIN_INIT_USERNAME` / `ADMIN_INIT_PASSWORD` or directly in the DB.

---

## TechJobs Portal Guide

Navigate to `/jobs`:

| Flow | Path | Description |
|------|------|-------------|
| Landing | `/jobs` | Browse vacancies & developers (with filters) |
| Auth | `/jobs/auth` | Register / Login as Developer or Employer |
| Developer Cabinet | `/jobs/developer` | Edit profile, skills, portfolio, see applications |
| Employer Cabinet | `/jobs/employer` | Post vacancies, see applicants, hire |

**Dark/Light mode** toggle and **language switcher** are available in the portal header.

---

## Testing

```bash
# Run all Jest tests (13 tests / 4 suites)
npm --workspace=apps/server test

# Run with coverage
npm --workspace=apps/server test -- --coverage

# TypeScript typecheck (frontend)
cd apps/web && npx tsc --noEmit
```

**Test suites:**
- `health.test.ts` — health probe, 404 handler, security headers
- `security-auth.test.ts` — `escapeHtml`, `isAllowedImageUpload`, JWT guards
- `content-blog-leads.test.ts` — courses, blog, leads CRUD
- `jobs-portal.test.ts` — full Developer ↔ Employer ↔ Admin lifecycle

---

## Docker Compose Deploy

```bash
# 1. Copy and fill in environment file
cp .env.example .env
# Edit .env — set JWT_SECRET, TG_BOT_TOKEN, TG_CHAT_ID, etc.

# 2. Build and start all services
docker compose up -d --build

# 3. Check health
curl http://localhost/api/health
# → {"status":"ok","timestamp":"..."}

# 4. Logs
docker compose logs -f server
docker compose logs -f web
```

Services started:
- `nginx` — reverse proxy on port 80
- `server` — Express API on internal port 5000
- `web` — Next.js on internal port 3000

> See [DEPLOY.md](DEPLOY.md) for full production deployment instructions.

---

## Kubernetes Deploy

```bash
# Apply all manifests (namespace first)
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.example.yaml  # rename & fill real values first!
kubectl apply -f k8s/pvc.yaml
kubectl apply -f k8s/server.yaml
kubectl apply -f k8s/web.yaml
kubectl apply -f k8s/network-policy.yaml
kubectl apply -f k8s/ingress.yaml

# Check rollout
kubectl -n it-center rollout status deployment/server-deployment
kubectl -n it-center rollout status deployment/web-deployment
```

Security controls enforced in pods:
- `runAsNonRoot: true` (UID 1001)
- `allowPrivilegeEscalation: false`
- `capabilities.drop: ALL`
- `seccompProfile: RuntimeDefault`
- `readOnlyRootFilesystem: true` (web pod)
- `NetworkPolicy` — default deny + explicit allow rules

> See [DEPLOY.md](DEPLOY.md) for full K8s guide including TLS, secrets, and backup.

---

## CI/CD Pipeline

### `.github/workflows/ci-cd.yml` — Main Pipeline

```
push to main
     │
     ▼
┌─────────────────────────────┐
│  test-and-build             │
│  ├─ npm ci                  │
│  ├─ prisma db push (SQLite) │
│  ├─ Jest (13/13 tests)      │
│  ├─ Next.js tsc + build     │
│  └─ npm audit --level=high  │
└─────────────┬───────────────┘
              │ (on push to main)
              ▼
┌─────────────────────────────┐
│  docker-publish             │
│  ├─ Build server image      │
│  ├─ Trivy scan server       │
│  ├─ Push server → GHCR      │
│  ├─ Build web image         │
│  ├─ Trivy scan web          │
│  └─ Push web → GHCR         │
└─────────────┬───────────────┘
              │ (if K8S_DEPLOY_ENABLED=true)
              ▼
┌─────────────────────────────┐
│  deploy-kubernetes          │
│  ├─ kubectl apply manifests │
│  └─ rollout status check    │
└─────────────────────────────┘
```

### `.github/workflows/devsecops.yml` — Security Pipeline

Runs on push, PR, and **weekly** (Mondays 03:00 UTC):

| Job | Tool | Checks |
|-----|------|--------|
| `secret-scan` | Gitleaks v2 | Leaked tokens/keys in git history |
| `sast-codeql` | CodeQL | JS/TS vulnerabilities (SAST) |
| `trivy-fs-and-iac` | Trivy | Deps (vuln) + Dockerfile/K8s (misconfig) |

SARIF reports uploaded to **GitHub Security** → Code Scanning tab.

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `GITHUB_TOKEN` | Auto-provided by GitHub Actions |
| `KUBECONFIG` | Base64-encoded kubeconfig for K8s deploy |
| `GITLEAKS_LICENSE` | (Optional) Gitleaks license for private repos |

---

## Security

See [SECURITY.md](SECURITY.md) for the full security policy, implemented controls, and vulnerability reporting.
