# Security policy

## Reporting a vulnerability

Email **security@owndemo.cloud** (or support@owndemo.cloud) with the steps to reproduce, the
version of OwnDemo (Settings shows it) and what you expected to happen. You can also report
privately on GitHub: **Report a vulnerability** on this repository's Security tab. Please don't
open a public GitHub issue for security problems. We read every report and fix confirmed issues in the next
release.

In scope: the OwnDemo Chrome extension, the files it exports, and https://owndemo.cloud.
Payments and license keys are handled by Polar (polar.sh); report problems with checkout or the
customer portal to Polar.

## How OwnDemo is built to be safe

- **Recordings stay on your device.** Screenshots and steps live in the extension's own storage.
  The only network request is the license check with Polar (api.polar.sh).
- **Least privilege.** Access to websites is requested at the first recording, and the recorder is
  injected only into the tab you record, only while recording.
- **Content scripts are treated as untrusted.** Only OwnDemo's own pages can start, stop or discard a
  recording; messages from web pages' contexts are shape-checked; stored data (license key,
  settings) is not readable from content scripts.
- **Strict Content Security Policy** for the extension's pages: no remote or inline scripts, no
  `eval`.
- **Exports are inert by design.** Text captured from web pages is escaped in every export
  (HTML, Markdown, clipboard). Exported demos carry their own Content-Security-Policy that allows
  only OwnDemo's player script (by hash) and no network access, and the embed snippet loads them in
  a sandboxed iframe. Page addresses in exports keep only the site and path: query strings and
  fragments, which can hold sign-in tokens, are dropped.
- **Sensitive data is blurred.** Password fields always; emails, phone numbers, card numbers and API
  keys automatically with Pro, or by hand with the blur tool.

The website sends HSTS, a strict Content-Security-Policy and related headers, and publishes
[/.well-known/security.txt](https://owndemo.cloud/.well-known/security.txt).
