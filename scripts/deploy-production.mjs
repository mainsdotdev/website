import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { parseEnv } from "node:util";

const args = process.argv.slice(2);
if (args.some(arg => !["--dry-run", "--upload-only"].includes(arg))) {
  throw new Error("Usage: npm run upload:production or npm run deploy:production [-- --dry-run]");
}
const dryRun = args.includes("--dry-run");
const uploadOnly = args.includes("--upload-only");
if (process.env.WORKERS_CI === "1" || process.env.GITHUB_ACTIONS === "true") {
  throw new Error("Run website releases from a local checkout of main.");
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const branch = "main";
if (git("branch", "--show-current") !== branch) {
  throw new Error(`Production releases must be built from ${branch}.`);
}
const ref = git("rev-parse", "HEAD");
const checkTree = () => {
  if (dryRun) return;
  if (git("status", "--porcelain")) {
    throw new Error("The release would include uncommitted changes. Inspect git status before publishing.");
  }
  const upstream = git("ls-remote", "--exit-code", "origin", "refs/heads/" + branch).split(/\s/)[0];
  if (upstream !== ref) {
    throw new Error(`Production releases must match the latest commit on origin/${branch}.`);
  }
};
checkTree();

const file = ".env.production.local";
if (existsSync(file)) {
  const pinned = parseEnv(readFileSync(file, "utf8")).CLOUDFLARE_ACCOUNT_ID;
  if (pinned && process.env.CLOUDFLARE_ACCOUNT_ID && pinned !== process.env.CLOUDFLARE_ACCOUNT_ID) {
    throw new Error("The shell's Cloudflare account differs from .env.production.local.");
  }
  process.loadEnvFile(file);
}
if (!/^[0-9a-f]{32}$/.test(process.env.CLOUDFLARE_ACCOUNT_ID ?? "")) {
  throw new Error("Set the production CLOUDFLARE_ACCOUNT_ID in .env.production.local.");
}

const config = "wrangler.production.jsonc";
const worker = JSON.parse(readFileSync(config, "utf8"));
if (worker.name !== "mains-website" || worker.assets.directory !== "./out") {
  throw new Error("Unexpected production Worker or assets directory.");
}

const run = (command, args) => execFileSync(command, args, { stdio: "inherit" });
const wrangler = (...args) => run(process.execPath, [
  "node_modules/wrangler/bin/wrangler.js", ...args, "--config", config, "--profile", "mains-production",
]);
const tag = `${branch}-${ref.slice(0, 9)}-${Date.now().toString(36)}`;
const message = `Website ${branch} ${ref.slice(0, 12)}`;
run("npm", ["run", "build:production"]);
const expected = readFileSync("out/index.html", "utf8");
if (git("rev-parse", "HEAD") !== ref || git("branch", "--show-current") !== branch) {
  throw new Error("Branch or commit changed during the build.");
}
checkTree();

// Version deployments leave DNS, routes, and the separate redirect Worker alone.
wrangler("versions", "upload", "--tag", tag, "--message", message, ...(dryRun ? ["--dry-run"] : []));
if (!dryRun && uploadOnly) {
  console.log(`Uploaded ${tag} to ${worker.name}. Live traffic is unchanged.`);
}
if (!dryRun && !uploadOnly) {
  wrangler("versions", "deploy", "--version-tag", tag + "@100%", "--message", message, "--yes");
  const url = "https://mains.dev/";
  for (let attempt = 0; attempt < 12; attempt++) {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10000) })
      .catch(() => null);
    if (response?.status === 200 && await response.text() === expected) {
      console.log(`Verified ${url} at ${tag}`);
      break;
    }
    if (attempt === 11) throw new Error(`Version ${tag} deployed, but the live HTML could not be verified.`);
    await wait(3000);
  }
}
