# Mains Landing

Website for [Mains](https://mains.dev) — a macOS desktop app for running AI coding agents (Claude Code, Copilot, Codex, Cursor) in secure, Git-backed workspaces.

The site covers what Mains does, download links for the latest release, integrations, changelog, and the blog.

- **App repository:** [mainsdotdev/mains](https://github.com/mainsdotdev/mains)
- **Live site:** [mains.dev](https://mains.dev)

## Publish to mains.dev

Build and publish `mains-website` manually from a local checkout of
`mainsdotdev/website`. Cloudflare is connected to `main` with automatic
production and preview builds disabled. Pushes and merges leave the site unchanged.

Use Node 22.19+ and the `mains-production` Wrangler profile. In a new checkout,
run `npm ci` and configure the production account ID and existing public Web
Analytics site token in the ignored `.env.production.local` using `.env.example`.
Wrangler handles authentication separately.

Start with a clean checkout of the latest GitHub `main` commit.

```sh
git switch main
git pull --ff-only origin main
npm run deploy:production -- --dry-run
```

The dry run validates the export locally. Choose one release path.

- **Prepare a version for later.** Run `npm run upload:production`. The
  version receives no traffic. To publish that exact version, open
  **Workers & Pages → mains-website → Deployments**, match the
  `Website main <commit>` entry to the printed tag and select **Deploy**.
- **Publish directly.** Run `npm run deploy:production` to build a fresh
  version, send it 100% of traffic and verify the live homepage against the export.

Both commands check that the checkout matches GitHub `main` before and after
the build. They leave DNS, Worker routes and the redirect Worker unchanged.
For rollback, choose the last working version under **Deployments**.

### Routing

- `https://mains.dev/*` serves the website. `www.mains.dev/*` and
  `http://mains.dev/*` use `mains-website-redirect` to return a 301 to the
  HTTPS apex, preserving the path and query.
- Keep both DNS records **Proxied**. The apex A record uses
  [Cloudflare's reserved placeholder address](https://developers.cloudflare.com/rules/page-rules/)
  `192.0.2.1`. The `www` CNAME targets `mains.dev`. The Workers answer requests
  directly. The placeholder has no origin server.
- When adding an MP4 clip, include its path in `assets.run_worker_first` in
  both website configurations. Run `npm run test:cloudflare` to check media
  seeking, image compatibility and redirects.

## Cloudflare preview

The temporary `mains-website-preview` Worker serves a separate static export
on `workers.dev`. It has no custom domains or Git integration. The preview
disables analytics, asks search engines to skip indexing, and serves original
images. Canonical and social URLs still use `https://mains.dev`.

To reproduce it locally, run these commands from this directory.

```sh
npm ci
npm run build:preview
npx wrangler dev --local --config wrangler.preview.jsonc
```

To refresh the preview manually after the preview build, set
`CLOUDFLARE_ACCOUNT_ID` to the Mains staging account in your shell and run
`npx wrangler deploy --config wrangler.preview.jsonc --profile default`.
Clear the staging override before publishing to production.

## Analytics

The site uses [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/),
which is cookieless: the beacon sets no cookies and uses no browser storage.

In the Cloudflare dashboard, go to **Analytics & Logs → Web Analytics → Add a site**,
enter `mains.dev`, and copy the `token` value from the JS snippet's
`data-cf-beacon` attribute. Copy `.env.example` to `.env.local` and set
`NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN` to that token. Set the same variable in the
production hosting environment **before building**, then rebuild and deploy.
A missing, empty or invalid token disables analytics; the development server
never loads it.

The beacon tracks Next.js client navigation on its own (SPA mode is on by
default), so no extra page-view code is needed. After deployment, open the site
with an ad blocker disabled and check for a request to
`cloudflareinsights.com/cdn-cgi/rum`; visits appear in the dashboard within a
few minutes.
