import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const build = {
  WORKERS_CI: "1",
  WORKERS_CI_BRANCH: "main",
  WORKERS_CI_COMMIT_SHA: "abcde".repeat(8),
  CLOUDFLARE_API_TOKEN: "read-only",
  WEBSITE_UPLOAD_TOKEN: "website-only",
};

function run(cwd, script, env = build) {
  return spawnSync(process.execPath, [fileURLToPath(new URL(script, import.meta.url))], {
    cwd, env, encoding: "utf8",
  });
}

test("Workers Builds can only prepare an inactive website version from main", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "website-build-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const bin = join(cwd, "node_modules/wrangler/bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "wrangler.js"), `
    if (process.env.CLOUDFLARE_API_TOKEN !== "website-only") process.exit(1);
    console.log(JSON.stringify(process.argv.slice(2)));
  `);

  const result = run(cwd, "./upload-production.mjs");
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [
    "versions", "upload", "--config", "wrangler.production.jsonc", "--name", "mains-website",
    "--message", "Website main abcdeabcdeab",
  ]);
  for (const override of [
    { WORKERS_CI: "0" }, { WORKERS_CI_BRANCH: "feature" }, { WORKERS_CI_COMMIT_SHA: "" },
    { WEBSITE_UPLOAD_TOKEN: "" },
  ]) {
    const blocked = run(cwd, "./upload-production.mjs", { ...build, ...override });
    assert.equal(blocked.status, 1);
    assert.equal(blocked.stdout, "");
  }
  const deploy = run(cwd, "./deploy-production.mjs");
  assert.equal(deploy.status, 1);
  assert.match(deploy.stderr, /Promote the version manually/);
});
