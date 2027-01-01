import { execFileSync } from "node:child_process";

// Workers Builds prepares a version. Promotion is a separate dashboard action.
const { WEBSITE_UPLOAD_TOKEN, ...env } = process.env;
const commit = env.WORKERS_CI_COMMIT_SHA;
if (env.WORKERS_CI !== "1" || env.WORKERS_CI_BRANCH !== "main" || !/^[0-9a-f]{40}$/.test(commit ?? "")) {
  throw new Error("Only a Workers Builds run for main can upload a website version.");
}
if (!WEBSITE_UPLOAD_TOKEN) {
  throw new Error("Configure WEBSITE_UPLOAD_TOKEN as an encrypted production build secret.");
}

// The default Workers Builds token is read-only. Use the single-Worker token for this command.
execFileSync(process.execPath, [
  "node_modules/wrangler/bin/wrangler.js", "versions", "upload",
  "--config", "wrangler.production.jsonc", "--name", "mains-website",
  "--message", `Website main ${commit.slice(0, 12)}`,
], {
  stdio: "inherit",
  env: { ...env, CLOUDFLARE_API_TOKEN: WEBSITE_UPLOAD_TOKEN },
});
