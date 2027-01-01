import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const release = fileURLToPath(new URL("./deploy-production.mjs", import.meta.url));
function run(cwd, args, extra = {}) {
  const env = { PATH: process.env.PATH, HOME: cwd, CLOUDFLARE_ACCOUNT_ID: "0".repeat(32), ...extra };
  return spawnSync(process.execPath, [release, ...args], { cwd, env, encoding: "utf8" });
}

test("Cloudflare and GitHub builds cannot publish or upload the website", () => {
  for (const provider of [{ WORKERS_CI: "1" }, { GITHUB_ACTIONS: "true" }]) {
    for (const args of [[], ["--upload-only"]]) {
      const result = run(tmpdir(), args, provider);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /local checkout of main/);
    }
  }
});

test("a clean local main can upload one website version with no live deployment", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "website-release-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "-q", "--initial-branch=main");
  const commit = () => git("-c", "user.name=Test", "-c", "user.email=test@example.org",
    "-c", "commit.gpgsign=false", "commit", "--allow-empty", "-qm", "test website");
  writeFileSync(join(cwd, ".gitignore"), ".npm/\nnode_modules/\nout/\n");
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ scripts: { "build:production": "node build.js" } }));
  writeFileSync(join(cwd, "build.js"), `
    const fs = require("node:fs");
    fs.mkdirSync("out", { recursive: true });
    fs.writeFileSync("out/index.html", "test");
  `);
  writeFileSync(join(cwd, "wrangler.production.jsonc"), JSON.stringify({
    name: "mains-website", assets: { directory: "./out" },
  }));
  const bin = join(cwd, "node_modules/wrangler/bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "wrangler.js"), `
    const args = process.argv.slice(2);
    if (args[0] !== "versions" || args[1] !== "upload") process.exit(1);
    require("node:fs").appendFileSync("out/calls", JSON.stringify(args) + "\\n");
  `);
  git("add", ".");
  commit();
  git("clone", "-q", "--bare", ".", ".git/upstream.git");
  git("remote", "add", "origin", ".git/upstream.git");
  const sha = git("rev-parse", "HEAD");
  const result = run(cwd, ["--upload-only"]);
  assert.equal(result.status, 0, result.stderr);
  const call = JSON.parse(readFileSync(join(cwd, "out/calls"), "utf8"));
  assert.deepEqual(call, [
    "versions", "upload", "--tag", call[3], "--message", "Website main " + sha.slice(0, 12),
    "--config", "wrangler.production.jsonc", "--profile", "mains-production",
  ]);
  assert.ok(call[3].startsWith("main-" + sha.slice(0, 9) + "-"));
  assert.match(result.stdout, /Live traffic is unchanged/);

  git("switch", "-q", "-c", "feature");
  assert.match(run(cwd, ["--upload-only"]).stderr, /must be built from main/);
  git("switch", "-q", "main");
  commit();
  assert.match(run(cwd, ["--upload-only"]).stderr, /must match the latest commit/);
  writeFileSync(join(cwd, "dirty"), "uncommitted");
  assert.match(run(cwd, ["--upload-only"]).stderr, /uncommitted changes/);
});
