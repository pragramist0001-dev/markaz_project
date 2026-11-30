# IT Center Surxondaryo & TechJobs — Production Deploy Qo'llanmasi

## 1. Xavfsizlik & Muhit o'zgaruvchilari
1. `.env.example` dan `.env` yarating:
   ```bash
   cp .env.example .env
   ```
2. `JWT_SECRET` ga kamida 32+ belgili tasodifiy kalit qo'ying (`openssl rand -hex 32`), chunki `NODE_ENV=production` rejimida kuchsiz yoki bo'sh kalit bilan server ishga tushmaydi.
3. `ADMIN_INIT_PASSWORD` ni kuchli parolga almashtiring.

## 2. Docker Compose bilan ishga tushirish (Tavsiya etiladi — VPS / Server)
```bash
docker compose build
docker compose up -d
```
- **Nginx reverse proxy**: `80`-portda tinglaydi (`/api/*` va `/uploads/*` -> `server:5000`, `/` -> `web:3000`).
- **Ma'lumotlar bazasi (SQLite WAL)** va **Yuklangan rasmlar**: `itcenter_db` (`/app/data/prod.db`) va `itcenter_uploads` (`/app/uploads`) Docker volume'larida saqlanadi — konteyner qayta yig'ilsa ham ma'lumotlar o'chmaydi.
- Healthcheck endpointlari: `/api/health` (liveness) va `/api/ready` (DB readiness).

### SQLite Zaxira nusxa (Backup)
```bash
docker compose exec server sqlite3 /app/data/prod.db ".backup '/app/data/backup.db'"
```

## 3. Kubernetes (k8s) bilan ishga tushirish
`k8s/server.yaml` va `k8s/web.yaml` ichidagi `ghcr.io/OWNER/...` manzillarini o'z GHCR/Docker Hub repozitoriyingizga almashtiring, so'ng:
```bash
kubectl apply -f k8s/namespace.yaml
kubectl -n it-center create secret generic itcenter-secrets \
  --from-literal=JWT_SECRET="$(openssl rand -hex 32)" \
  --from-literal=ADMIN_INIT_USERNAME="admin" \
  --from-literal=ADMIN_INIT_PASSWORD="StrongPassword!2026"
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/pvc.yaml
kubectl apply -f k8s/server.yaml
kubectl apply -f k8s/web.yaml
kubectl apply -f k8s/ingress.yaml
```

## 4. CI/CD (GitHub Actions)
- `.github/workflows/ci-cd.yml` har bir `push` / `pull_request` da avtomatik Prisma sync, backend `tsc` + Jest testlari, frontend `tsc --noEmit` + `next build` va `npm audit` bajaradi.
- `main` branchga push bo'lganda Docker image'larni `ghcr.io` ga yuklaydi; agar repo Settings da `K8S_DEPLOY_ENABLED=true` va `KUBECONFIG` secret kiritilsa, Kubernetes klasteriga avtomatik deploy qiladi.

## 5. Testlar (Jest)
```bash
npm --workspace=apps/server test
```
