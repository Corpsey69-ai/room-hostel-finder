// Run "node start-local.js" in CMD to start the website and API together.
const { fork, spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");

const frontendDir = path.join(__dirname, "frontend");
const next = path.join(frontendDir, "node_modules", "next", "dist", "bin", "next");
if (!existsSync(next)) {
  console.error("Install the frontend dependencies first: cd frontend && npm ci");
  process.exit(1);
}
const backendPort = process.env.BACKEND_PORT || "4000";
const frontendPort = process.env.FRONTEND_PORT || "3000";
const site = "http://127.0.0.1:" + frontendPort;
const address = process.argv[2] || process.env.NEXT_PUBLIC_APP_URL || site;
let publicSite;
try {
  const url = new URL(address);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password ||
      url.hostname.includes("*") || url.pathname !== "/" || url.search || url.hash) {
    throw new Error();
  }
  publicSite = url.origin;
} catch {
  console.error("Paste the full forwarded website address, for example: node start-local.js https://your-tunnel.example");
  process.exit(1);
}
const backend = fork(path.join(__dirname, "backend", "server.js"), [], { stdio: ["inherit", "inherit", "inherit", "ipc"] });
let frontend;
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  frontend?.kill();
  backend.kill();
}
backend.on("exit", code => stop(code ?? 1));
backend.on("error", error => { console.error(error.message); stop(1); });
backend.once("message", message => {
  if (message !== "ready") return;
  console.log("Website: " + publicSite + " | Backend check: " + publicSite + "/api/health | Stop: Ctrl+C");
  if (publicSite !== site) console.log("Local frontend: " + site + " | Forward port " + frontendPort + " in VS Code.");
  frontend = spawn(process.execPath, [next, "dev", "--hostname", "127.0.0.1", "--port", frontendPort], {
    cwd: frontendDir,
    stdio: "inherit",
    env: {
      ...process.env,
      RHF_AUTH_PROVIDER: "local",
      LOCAL_API_URL: "http://127.0.0.1:" + backendPort,
      NEXT_PUBLIC_APP_URL: publicSite,
    },
  });
  frontend.on("exit", code => stop(code ?? 1));
  frontend.on("error", error => { console.error(error.message); stop(1); });
});
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
