const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const webDir = path.resolve(__dirname, "..");
const monorepoServer = path.join(webDir, ".next", "standalone", "apps", "web", "server.js");
const rootServer = path.join(webDir, ".next", "standalone", "server.js");

let command;
let args;

if (fs.existsSync(monorepoServer)) {
  command = process.execPath;
  args = [monorepoServer];
} else if (fs.existsSync(rootServer)) {
  command = process.execPath;
  args = [rootServer];
} else {
  const nextBin = require.resolve("next/dist/bin/next");
  command = process.execPath;
  args = [nextBin, "start"];
}

const child = spawn(command, args, {
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
    HOSTNAME: process.env.HOSTNAME || "0.0.0.0",
    PORT: process.env.PORT || "3000",
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
