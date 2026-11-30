# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| `main` branch (latest) | ✅ Active security fixes |
| Older releases | ❌ No support |

We follow a **rolling release** model — always deploy from the latest `main`.

---

## Reporting a Vulnerability

**Do NOT open a public GitHub Issue for security vulnerabilities.**

Please report security issues privately:

| Channel | Contact |
|---------|---------|
| **GitHub** | Use [GitHub Private Security Advisory](https://github.com/YOUR_ORG/markaz_project/security/advisories/new) |
| **Telegram** | Contact admin via the Telegram link in the site footer |
| **Email** | admin@itcenter-surxondaryo.uz |

**What to include in your report:**
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

We aim to respond within **48 hours** and release a patch within **7 days** for confirmed critical issues.

---

## Security Controls Implemented

### 🔑 Authentication & Authorization

| Control | Implementation |
|---------|---------------|
| JWT signing | `getJwtSecret()` in `security.ts` — throws `Error` in production if secret < 32 chars |
| Admin vs Portal JWT isolation | `auth.ts` middleware: portal tokens (`portalUserId` payload) are blocked on `/api/admin/*` with **403** |
| Login rate limiting | `loginLimiter`: 10 requests / 15 min per IP (`/api/auth/login`) |
| Portal auth rate limiting | `portalAuthLimiter`: 10 requests / 15 min per IP |
| Lead submission rate limiting | `leadLimiter`: 5 requests / 10 min per IP |
| Global API rate limiting | 100 requests / 15 min per IP |

### 🛡️ Input Validation & Sanitization

| Control | Implementation |
|---------|---------------|
| HTML injection prevention | `escapeHtml()` applied to all user-supplied text before Telegram dispatch |
| File upload allowlist | `isAllowedImageUpload()`: MIME type **and** extension must match `{image/jpeg, image/png, image/webp, image/gif}` |
| UUID filenames | Uploaded files renamed via `crypto.randomUUID()` — no path traversal possible |
| `UPLOADS_DIR` env var | Upload directory is configurable; never inlined from request input |

### 🌐 HTTP Security Headers

Applied by `securityHeaders()` middleware to all responses:

| Header | Value |
|--------|-------|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `X-XSS-Protection` | `1; mode=block` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (production only) |
| `Content-Security-Policy` | Restrict scripts, styles, images to same origin + trusted CDNs |

### 🗄️ Database Security

| Control | Implementation |
|---------|---------------|
| SQLite WAL mode | `PRAGMA journal_mode=WAL` — concurrent reads, crash-safe writes |
| Foreign key enforcement | `PRAGMA foreign_keys=ON` |
| DB indexes | `@@index` on `Lead`, `BlogPost`, `DeveloperProfile`, `JobVacancy`, `JobApplication` |
| Prisma parameterized queries | All DB queries via Prisma ORM — no raw SQL string interpolation |

### 🐳 Container Security

| Control | Implementation |
|---------|---------------|
| Non-root user | Both Dockerfiles run as UID **1001** (`node` user) |
| `no-new-privileges` | `security_opt: [no-new-privileges:true]` in `docker-compose.yml` |
| `cap_drop: ALL` | All Linux capabilities dropped in Docker Compose and K8s pods |
| `readOnlyRootFilesystem` | Enabled on the Next.js web pod (`/tmp` via `emptyDir`) |
| `seccompProfile: RuntimeDefault` | Applied to all K8s pods |
| `allowPrivilegeEscalation: false` | Applied to all K8s pods |
| Multi-stage builds | Dev deps excluded from final production images |

### ☸️ Kubernetes Security

| Control | Implementation |
|---------|---------------|
| NetworkPolicy | Default-deny all ingress/egress; explicit allow rules only for needed paths |
| Pod Security Context | `runAsNonRoot: true`, `runAsUser: 1001`, `fsGroup: 1001` |
| Namespace isolation | All workloads in `it-center` namespace |
| Ingress rate limiting | Nginx ingress annotations: `limit-rps: "20"` (API), auth paths more restrictive |
| Secrets management | K8s `Secret` objects for `JWT_SECRET`, `TG_BOT_TOKEN`, `TG_CHAT_ID` |

### 🌍 Network & Reverse Proxy

| Control | Implementation |
|---------|---------------|
| CORS origin allowlist | `CORS_ORIGINS` env var; default `http://localhost:3000` |
| Nginx rate-limit zones | `api_limit 20r/s`, `auth_limit 5r/m` per IP |
| Dotfile access blocked | Nginx `location ~ /\.` → `deny all` |
| Security headers at proxy | Duplicated in Nginx config for defence-in-depth |

### 🔍 DevSecOps Pipeline

| Stage | Tool | What It Checks |
|-------|------|---------------|
| Secret scanning | **Gitleaks v2** | Leaked tokens/API keys in full git history |
| SAST | **CodeQL** | JavaScript/TypeScript vulnerabilities |
| Dependency vulnerabilities | **npm audit** | Known CVEs in npm packages |
| Container image scanning | **Trivy** | OS + app layer CVEs in Docker images |
| IaC & Dockerfile scanning | **Trivy fs** | Dockerfile misconfigs, K8s YAML security issues |
| Dependency updates | **Dependabot** | Weekly auto-PRs for npm, Docker, GitHub Actions |

Findings are uploaded as **SARIF** reports to GitHub Security → Code Scanning.

### ⚙️ Application-Level

| Control | Implementation |
|---------|---------------|
| No stack trace leakage | Global error handler returns `{"error":"Internal server error"}` in production — no stack trace |
| Graceful shutdown | SIGTERM/SIGINT handlers close DB connections cleanly |
| Health & readiness probes | `/api/health` and `/api/ready` for liveness/readiness checks |
| Env-driven secrets | `TG_BOT_TOKEN`, `TG_CHAT_ID`, `JWT_SECRET` — never hardcoded |
| `ADMIN_INIT_PASSWORD` | Configurable via env var; must be changed before production |

---

## Deployment Security Checklist

Before going live, verify every item:

### Environment & Secrets

- [ ] `JWT_SECRET` is at least 64 random characters (`openssl rand -hex 32`)
- [ ] `ADMIN_INIT_PASSWORD` changed from default `admin123`
- [ ] `TG_BOT_TOKEN` and `TG_CHAT_ID` set for lead notifications
- [ ] All secrets stored in K8s `Secret` objects or a secrets manager (Vault, AWS SSM)
- [ ] `.env` file is **never committed** to git (`.gitignore` already excludes it)

### Infrastructure

- [ ] TLS/HTTPS enabled (cert-manager + Let's Encrypt or cloud load balancer)
- [ ] Nginx `server_tokens off` (already in `nginx.conf`)
- [ ] Firewall: only ports 80/443 exposed externally; 5000/3000 internal only
- [ ] SQLite database file on a persistent volume (not ephemeral container storage)
- [ ] Regular database backups configured (cron job or K8s `CronJob`)

### Application

- [ ] `NODE_ENV=production` set in all production containers
- [ ] `npm audit --audit-level=high` passes with no critical/high findings
- [ ] Trivy image scan passes with no unfixed CRITICAL/HIGH CVEs
- [ ] Gitleaks scan passes — no secrets in git history
- [ ] All 13 Jest tests passing on the production build

### Monitoring

- [ ] Log aggregation configured (ELK / Grafana Loki / CloudWatch)
- [ ] Alerting on 5xx error rate spikes
- [ ] Dependabot PR review process established

---

## Known Limitations

| Item | Notes |
|------|-------|
| SQLite for persistence | SQLite is single-writer; suitable for low-to-medium traffic. Migrate to PostgreSQL for high concurrency. |
| In-memory rate limiting | Rate limiters reset on pod restart. For multi-replica deploys, use Redis-backed rate limiting. |
| File storage | Uploaded files stored on PVC; not replicated. Use S3/GCS for multi-replica production. |

---

## Acknowledgements

Security tooling used in this project:

- [Gitleaks](https://github.com/gitleaks/gitleaks) — secret scanning
- [CodeQL](https://codeql.github.com/) — SAST analysis
- [Trivy](https://github.com/aquasecurity/trivy) — vulnerability & IaC scanning
- [Dependabot](https://docs.github.com/en/code-security/dependabot) — automated dependency updates
