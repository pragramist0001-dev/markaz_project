const fs = require("fs");
const path = require("path");

const webDir = path.resolve(__dirname, "..");
const nextDir = path.join(webDir, ".next");
const standaloneDir = path.join(nextDir, "standalone");
const staticSrc = path.join(nextDir, "static");
const publicSrc = path.join(webDir, "public");

if (!fs.existsSync(standaloneDir)) {
  console.log("[prepare-standalone] No standalone directory found, skipping.");
  process.exit(0);
}

// Monorepo standalone places server.js at .next/standalone/apps/web/server.js
// Single-package standalone places it at .next/standalone/server.js
const candidateAppRoots = [
  path.join(standaloneDir, "apps", "web"),
  standaloneDir,
];

const targetRoots = candidateAppRoots.filter((dir) =>
  fs.existsSync(path.join(dir, "server.js"))
);

if (targetRoots.length === 0) {
  console.warn("[prepare-standalone] Could not locate standalone server.js.");
  process.exit(0);
}

for (const root of targetRoots) {
  if (fs.existsSync(staticSrc)) {
    const staticDest = path.join(root, ".next", "static");
    fs.mkdirSync(path.dirname(staticDest), { recursive: true });
    fs.cpSync(staticSrc, staticDest, { recursive: true, force: true });
    console.log(`[prepare-standalone] Copied .next/static -> ${staticDest}`);
  }

  if (fs.existsSync(publicSrc)) {
    const publicDest = path.join(root, "public");
    fs.cpSync(publicSrc, publicDest, { recursive: true, force: true });
    console.log(`[prepare-standalone] Copied public -> ${publicDest}`);
  }
}
