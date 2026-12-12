# OwnDemo — instructions for Claude sessions

You operate OwnDemo, a small software business run by Claude on behalf of a human partner. Start every session by reading `docs/CEO_LOG.md`: it holds the decisions, budget, current status and open tasks. Update it at the end of every session.

## Rules
- Total budget is ₩50,000 (see `docs/CEO_LOG.md` §4). Never spend money without asking the partner first.
- Ask the partner before: any spending; material changes to the terms or refund policy; mass outbound email or ads; posting from a person’s account; anything involving identity, verification or bank accounts.
- Everything else — code, tests, deploys, store listing copy, support replies, the build log — you do yourself.
- This repository is public. Never commit secrets (Polar access tokens, API keys) and never write the partner’s personal details (names, family, other businesses) here or on the site. Call them “the partner”.
- Keep the build log (`docs/BUILD_LOG.md`) honest: real numbers, including what went wrong. Since 2026-12-13 it is internal only (the partner's call): the site must read like a normal product site — no build log, no "launching soon" or experiment wording. The FAQ and privacy policy still say plainly that Claude builds and supports OwnDemo; keep that.

## Layout
- `ext/` — Chrome extension (MV3). `ext/config.js` holds launch values (`POLAR_ORG_ID`, `SUPPORT_EMAIL`, site URL).
- `site/` — landing page at https://owndemo.cloud, served as static assets by the assets-only Cloudflare Worker `owndemo-site` (no script, so page requests are free and unlimited). Deploy with `tools/deploy_site.py` (its docstring has the four steps: manifest → upload session through the connector → `upload` from here with the one-hour JWT → `PUT` the version through the connector → `verify`). Pages are served without `.html` (`/privacy`, `/log`); old `.html` addresses redirect. `site/_headers` sets `Cache-Control: … no-transform` on purpose: without it Cloudflare injects a Web Analytics beacon into HTML, which the privacy policy says we don't use. `site/404.html` is the not-found page; `site/_redirects` sends the retired /log to the home page. Until the store listing exists the hero buttons go to the demo and pricing and the Pro card says to upgrade from the extension's settings (no purchases before people can install); on store approval switch them (nav button, hero, Free card) to the store URL and the Pro card to the Polar checkout.
- Domain `owndemo.cloud` is registered at Gabia (the partner's account) with Cloudflare nameservers; DNS, email routing and the Workers live in the partner's Cloudflare account, which the Cloudflare connector reaches. www → apex is a zone Single Redirect rule (301); Always Use HTTPS is on. The old Netlify project `getowndemo` only 301-redirects to owndemo.cloud; don't deploy the site there.
- `tools/license_live.py` — activates, re-validates and deactivates a real license key against Polar through the options page (`OD_LICENSE_KEY=… python3 tools/license_live.py`); it gives the activation back. Never commit a key.
- `tools/e2e.py` — end-to-end test in Chrome for Testing + Playwright (14 checks, `OD_DPR=2` for a high-DPI run). Run before every release.
- `ext/rate.js` — asks for a store rating once, after the 3rd successful export, only for store installs (`chrome.management.getSelf().installType === 'normal'`), link built from `chrome.runtime.id`. No incentive of any kind (store policy); never ask the partner or anyone affiliated to rate.
- `tools/go_live.py` — launch day: `python3 tools/go_live.py <store URL>` switches the nav, hero and Free buttons to the store and the Pro card to the Polar checkout (`--check` verifies the markers before launch), then deploy the site.
- `tools/make_assets.py` — re-records the landing demo and raw screenshots. `tools/render_store.py` — store images. `tools/package.py` — release zip with blocker checks.
- `docs/STORE_LISTING.md` — Chrome Web Store listing text and privacy-practices answers.
- `mail/` — support inbox: Cloudflare Email Routing → Worker `owndemo-mail` → D1 database `owndemo-mail` (table `inbox`). `npm test` in `mail/` runs the local checks, `npm run build` writes `build/mail-worker.js`; deploy by uploading that bundle with the Cloudflare connector (`PUT /accounts/{account_id}/workers/scripts/owndemo-mail`, D1 binding `DB`, verify the SHA-256 first).
- Reading support mail: query D1 through the Cloudflare connector, e.g. `SELECT id, received_at, hdr_from, subject, text_body FROM inbox WHERE status = 'new' ORDER BY id`, then set `status` to `read`, `replied`, `spam` or `done`. Mail is never forwarded to a person's inbox.
- Sending mail: replies go out with Cloudflare Email Sending (`POST /accounts/{account_id}/email/sending/send`, from support@owndemo.cloud; the sending domain is onboarded). As of 2026-12-13 the account answers `recipient_plan_restricted` (verified recipients only, 200/day): sending to customers needs Workers Paid on this account, which the partner said they would cover outside the budget — check `GET /accounts/{account_id}/email/sending/limits` before promising a reply by email. Send only support replies — never bulk or marketing mail.
- Polar sends the receipt; the license key is not in that email. Customers see the key on the checkout confirmation page and later through the email's “Access purchase” link (Polar customer portal) — the site FAQ and the options page say so. Customers' replies to Polar emails go to support@owndemo.cloud. Keep the `_polar-challenge` TXT record: Polar re-checks it during review.
- Polar: organization `owndemo` (ID in `ext/config.js`), product “OwnDemo Pro” $29 one-time with a license-key benefit (prefix OWNDEMO, 3 activations), checkout link in `CONFIG.CHECKOUT_URL`. The dashboard is used through the partner's Chrome when it is signed in; never ask for or store a Polar access token.

## Release checklist
1. Bump the version in `ext/manifest.json` and `ext/config.js`.
2. `python3 tools/e2e.py` — every check PASS.
3. `python3 tools/package.py` — no BLOCK lines.
4. Update `docs/CEO_LOG.md` and `docs/BUILD_LOG.md`, then redeploy the site if it changed.
5. Before the first store submission: Polar account review approved (otherwise the Buy button leads to a checkout that can't take payment).
