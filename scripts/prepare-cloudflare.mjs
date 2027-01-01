import { readFile, readdir, rename, writeFile } from "node:fs/promises";

const target = process.argv[2];
if (!["preview", "production"].includes(target)) throw new Error("Expected preview or production");
const preview = target === "preview";
const out = new URL("../out/", import.meta.url);
const home = await readFile(new URL("index.html", out), "utf8");
const robots = preview ? "noindex, nofollow" : "index, follow";
if (!home.includes(`<meta name="robots" content="${robots}"`) ||
    home.includes("static.cloudflareinsights.com/beacon.min.js") !== !preview) {
  throw new Error(`Unexpected indexing or analytics settings for ${target}. Check .env.production.local.`);
}

const config = JSON.parse(await readFile(new URL(`../wrangler.${target}.jsonc`, import.meta.url), "utf8"));
const files = await readdir(out, { recursive: true });
for (const path of files) {
  if (path.endsWith(".mp4") && !config.assets.run_worker_first.includes("/" + path)) {
    throw new Error(`Include /${path} in assets.run_worker_first so that seeking works.`);
  }
}

// Next exports this GET handler without an extension. Workers needs .html
// to serve the playable demo as a document at /demos/field-synth.
await rename(new URL("demos/field-synth", out), new URL("demos/field-synth.html", out));
await writeFile(new URL(".assetsignore", out), "**/*.map\n");
const policy = preview ? "X-Robots-Tag: noindex, nofollow" : "Strict-Transport-Security: max-age=31536000";
await writeFile(new URL("_headers", out), `/*
  ${policy}
  X-Content-Type-Options: nosniff

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`);
