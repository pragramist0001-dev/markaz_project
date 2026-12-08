# IT Center Surxondaryo — Taʼlim va Karyera Portali

**IT Center Surxondaryo** (Termiz) öquv markazining töliq full-stack veb-platformasi, Telegram bot integratsiyasi, real vaqtdagi admin boshqaruv paneli va **Android (APK / Google Play `.aab`)** mobil ilovasini öz içiga olgan monorepo loyiha.

- **Ishlab chiqariş domeni:** `https://itparktermiz.duckdns.org`
- **Maxfiylik siyosati (Web & Play Store):** `https://itparktermiz.duckdns.org/privacy`
- **Admin paneli:** `https://itparktermiz.duckdns.org/admin/login`
- **Android Package ID:** `uz.itcenter.surxondaryo`

---

## Texnologiyalar (Tech Stack)

| Qatlam | Texnologiya |
| :--- | :--- |
| **Web Frontend** | Next.js `16.4.6` (App Router, Standalone), React `19`, TypeScript, Tailwind CSS `4` |
| **Backend API** | Express `5`, TypeScript, Prisma `5` ORM, SQLite (`WAL` rejimi), JWT (`httpOnly` cookie + Bearer), `bcrypt`, `multer` |
| **Mobile App** | Expo SDK `58`, React Native `0.88`, `react-native-webview` `14`, Branded Native Loader, Play Store `.aab` & `.apk` |
| **Reverse Proxy** | Nginx (`deploy/nginx/nginx.conf`, SSL/TLS, `/api/` & `/uploads/` proxy, MIME & cache himoyasi) |
| **Konteynerlaş & CI/CD** | Docker, Docker Compose, GitHub Actions (`ci-cd.yml`, `android-apk.yml`), GHCR & Docker Hub (`pragramist0001/markaz_loyihasi`) |
| **Testlaş** | Jest `30` + Supertest (API integratsiya va xavfsizlik testlari) |

---

## Loyiha tuzilişi

```text
markaz_project/
├── apps/
│   ├── server/                  # Express 5 + Prisma API (:5000)
│   │   ├── prisma/              # schema.prisma va SQLite maʼlumotlar bazasi
│   │   ├── public/uploads/      # Admin orqali yuklangan rasmlar
│   │   ├── scripts/             # Telegram ulanish testi va utilitalar
│   │   ├── src/
│   │   │   ├── controllers/     # Admin, Leads, Courses, Mentors, Jobs, Testimonials, Events, Projects, Settings
│   │   │   ├── middleware/      # JWT auth, rate-limit, MIME/upload himoyasi
│   │   │   ├── routes/          # API endpointlari va health/ready tekşiruvlari
│   │   │   └── utils/           # Telegram bot xabarnoma va utilitalar
│   │   ├── tests/               # Jest + Supertest integratsiya testlari
│   │   └── Dockerfile
│   └── web/                     # Next.js 16 App Router (:3000)
│       ├── public/              # Statik ikonkalar, favicon, OG preview, hero rasmlari
│       ├── scripts/             # prepare-standalone.js & start-prod.js
│       ├── src/
│       │   ├── app/             # Bosh sahifa, Kurslar, Ustozlar, Study Jobs, Biz haqimizda, /privacy, /admin
│       │   ├── components/      # GlobalLoader, Light/Dark UI komponentlar, AmbientBackdrop, Admin CRUD
│       │   └── context/         # SiteContext (SSR + live API sync), LanguageContext, ThemeContext
│       └── Dockerfile
├── mobile/                      # Expo / React Native Android ilovasi
│   ├── assets/                  # App ikonkasi, adaptive-icon, splash
│   ├── App.tsx                  # WebView, BrandedLoader, xavfsiz tashqi linklar, BackHandler, Play Store recovery
│   ├── app.json                 # uz.itcenter.surxondaryo konfiguratsiyasi
│   └── eas.json
├── deploy/nginx/nginx.conf      # Production Nginx reverse proxy va xavfsizlik sarlavhalari
├── .github/workflows/
│   ├── ci-cd.yml                # Test, TypeScript, Next.js build, Docker image publish, Trivy scan
│   └── android-apk.yml          # Mustaqil Android .apk va Google Play .aab build
├── docker-compose.yml           # Lokal koddan yiğib işga tuşiriş
├── docker-compose.hub.yml       # Docker Hub (pragramist0001/markaz_project) tayyor imagelar bilan işga tuşiriş
└── .env.example
```

---

## Asosiy imkoniyatlar

- **Zamonaviy Light & Dark UI:** Kunduzgi rejimda tiniq Slate/Teal dizayn, tungi rejimda oyna effektli interaktiv fon (`AmbientBackdrop`), barça qurilmalar üçün töliq responsiv maket.
- **Branded Entrance Loader (Web & Mobile):** Veb-sayt va React Native ilovasida bir xil korporativ logotip hamda silliq animatsiyali yuklaniş ekrani.
- **Töliq Admin CMS (`/admin`):** Kurslar, ustozlar (karusel), öquvchi loyihalari, fikrlar, tadbirlar, Study Jobs vakansiyalari, sayt matnlari/rasmlari, Telegram bot va admin parolini boshqariş.
- **Telegram Bot Integratsiyasi:** Saytdagi barcha arizalar (kursga yoziliş, Study Jobs vakansiya arizasi, footer aloqa formasi) bir vaqtda bazaga yoziladi va Telegram botga MarkdownV2 xavfsiz formatida yuboriladi. Bot sozlamalari Admin panelidan ham, `.env` orqali ham boshqariladi.
- **Android Mobil Ilova (`mobile/`):** Barcha funksionallik (kurslar, ustozlar, Study Jobs, admin, Telegramga ötiş) mustaqil APK hamda Google Play Store `.aab` formatida ishlaydi.

---

## Lokal işga tuşiriş (Development)

### 1. Tayyorgarlik

Node.js `20+` örnatilgan bölişi kerak.

```bash
npm install
cp .env.example .env
```

`.env` faylida kamida `JWT_SECRET` (32+ belgi), ixtiyoriy ravishda `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni kiriting.

### 2. Maʼlumotlar bazasini tayyorlaş va backendni işga tuşiriş

```bash
npx prisma db push --schema=apps/server/prisma/schema.prisma
npm --workspace=apps/server run build
npm --workspace=apps/server run dev
```

API server `http://localhost:5000` da işga tüşadi (`GET /api/health` va `GET /api/ready`).

### 3. Web frontendni işga tuşiriş

```bash
npm --workspace=apps/web run dev
```

Sayt `http://localhost:3000` da oçiladi.

> **Admin standart kiriş (birinçi işga tüşganda):** login `admin`, parol `admin123` (kirgandan söng Admin -> Sozlamalar bölimidan darhol özgartiring).

---

## Docker orqali Production & Serverga joylaş

Loyihada ikki xil Compose fayli mavjud:
- `docker-compose.yml` — serverning özida `apps/server/Dockerfile` va `apps/web/Dockerfile` orqali yiğadi.
- `docker-compose.hub.yml` — GitHub Actions CI/CD orqali `pragramist0001/markaz_loyihasi` (Docker Hub) ga yuklangan tayyor imagelarni tortib oladi.

### Birinçi marta işga tuşiriş (VPS)

```bash
cp .env.example .env
# .env ichiga kuchli JWT_SECRET, NEXT_PUBLIC_SITE_URL va Telegram kalitlarini yozing

docker compose -f docker-compose.hub.yml pull
docker compose -f docker-compose.hub.yml up -d
```

Yoki lokal koddan yiğib işga tuşiriş üçün:

```bash
docker compose up -d --build
```

### Maʼlumotlarni saqlab qolgan holda serverni yangilaş (MUHIM!)

Serverdagi maʼlumotlar bazasi (`itcenter_db` / `apps/server/prisma/dev.db`) va yuklangan rasmlar (`itcenter_uploads` / `apps/server/public/uploads`) Docker named volumeʼlarda saqlanadi. **Heç qachon `-v` bayroğini işlatmang!**

Yangi versiyani xavfsiz yangilaş:

```bash
git pull origin main
docker compose -f docker-compose.hub.yml pull
docker compose -f docker-compose.hub.yml up -d --remove-orphans
docker image prune -f
```

### Admin parolini tiklaş (Docker içida)

Agar serverda admin paroli unutilsa, kompilyatsiya qilingan reset skriptidan foydalaning:

```bash
docker compose exec backend node dist/resetAdmin.js
```

---

## Android APK & Google Play Store (`.aab`)

Mobil ilova kodi `mobile/` papkasida joylaşgan. Push yoki GitHub Actions -> **Build Android APK & Play Store AAB** (`workflow_dispatch`) orqali avtomatik ikki xil artefakt yaratiladi:

1. **`IT-Center-Surxondaryo-APK`** (`app-release.apk`) — telefonga töğridan-töğri yuklab oçib köriş üçün.
2. **`IT-Center-Surxondaryo-PlayStore-AAB`** (`app-release.aab`) — Google Play Consoleʼga yuklaş üçün.

Play Store imzolangan `.aab` yiğilişi üçün GitHub Repository Secrets ga quyidagilarni qöşing:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Lokal tekşiriş:

```bash
cd mobile
npm ci
npx tsc --noEmit
CI=1 npx expo prebuild --platform android --no-install
```

Google Play Console talab qiladigan rasmiy Maxfiylik siyosati havolasi:
`https://itparktermiz.duckdns.org/privacy`

---

## Testlaş va Sifat Tekşiruvi

```bash
# Backend TypeScript build va Jest API testlari
npm --workspace=apps/server run build
npm --workspace=apps/server test

# Frontend TypeScript va Production Standalone build
cd apps/web && npx tsc --noEmit && cd ../..
npm --workspace=apps/web run build

# Mobile TypeScript tekşiruvi
cd mobile && npx tsc --noEmit && cd ..

# Docker Compose konfiguratsiyasini tekşiriş
docker compose config -q
docker compose -f docker-compose.hub.yml config -q
```
