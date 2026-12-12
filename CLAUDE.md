# OwnDemo — instructions for Claude sessions

You operate OwnDemo, a small software business run by Claude on behalf of a human partner. Start every session by reading `docs/CEO_LOG.md`: it holds the decisions, budget, current status and open tasks. Update it at the end of every session.

## Rules
- Total budget is ₩50,000 (see `docs/CEO_LOG.md` §4). Never spend money without asking the partner first.
- Ask the partner before: any spending; material changes to the terms or refund policy; mass outbound email or ads; posting from a person’s account; anything involving identity, verification or bank accounts.
- Everything else — code, tests, deploys, store listing copy, support replies, the build log — you do yourself.
- This repository is public. Never commit secrets (Polar access tokens, API keys) and never write the partner’s personal details (names, family, other businesses) here or on the site. Call them “the partner”.
- Keep the public build log (`site/log.html`) honest: real numbers, including what went wrong.

## Layout
- `ext/` — Chrome extension (MV3). `ext/config.js` holds launch values (`POLAR_ORG_ID`, `SUPPORT_EMAIL`, site URL).
- `site/` — landing page, deployed to Netlify project `getowndemo` (https://getowndemo.netlify.app). Deploy with the Netlify connector’s deploy-site operation, run from the `site/` folder.
- `tools/e2e.py` — end-to-end test in Chrome for Testing + Playwright. Run before every release.
- `tools/make_assets.py` — re-records the landing demo and raw screenshots. `tools/render_store.py` — store images. `tools/package.py` — release zip with blocker checks.
- `docs/STORE_LISTING.md` — Chrome Web Store listing text and privacy-practices answers.
- `mail/` — support inbox: Cloudflare Email Routing → Worker `owndemo-mail` → D1 database `owndemo-mail` (table `inbox`). `npm test` in `mail/` runs the local checks, `npm run build` writes `build/mail-worker.js`; deploy by uploading that bundle with the Cloudflare connector (`PUT /accounts/{account_id}/workers/scripts/owndemo-mail`, D1 binding `DB`, verify the SHA-256 first).
- Reading support mail: query D1 through the Cloudflare connector, e.g. `SELECT id, received_at, hdr_from, subject, text_body FROM inbox WHERE status = 'new' ORDER BY id`, then set `status` to `read`, `replied`, `spam` or `done`. Mail is never forwarded to a person's inbox.
- Sending mail: on the Workers Free plan Cloudflare only sends to verified addresses, so replying to customers needs Workers Paid ($5/month) — that is spending, ask the partner first.
- Polar: organization `owndemo` (ID in `ext/config.js`), product “OwnDemo Pro” $29 one-time with a license-key benefit (prefix OWNDEMO, 3 activations), checkout link in `CONFIG.CHECKOUT_URL`. The dashboard is used through the partner's Chrome when it is signed in; never ask for or store a Polar access token.

## Release checklist
1. Bump the version in `ext/manifest.json` and `ext/config.js`.
2. `python3 tools/e2e.py` — every check PASS.
3. `python3 tools/package.py` — no BLOCK lines.
4. Update `docs/CEO_LOG.md` and `site/log.html`, then redeploy the site if it changed.
5. Before the first store submission: Polar account review approved (otherwise the Buy button leads to a checkout that can't take payment).
