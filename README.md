# OwnDemo

OwnDemo is a Chrome extension. Click through a web app once and it gives you an **interactive product demo** and a **step-by-step guide**, saved together as one HTML file you can host anywhere. You don't need an account, and nothing is uploaded.

![Recording a sample CRM app, editing the steps, then clicking through the exported demo](store/demo.gif)

- Install: [Chrome Web Store](https://chromewebstore.google.com/detail/owndemo-interactive-demos/djalobiififniaeidnlkclmknmenacmi)
- Website: https://owndemo.cloud
- Build log: `docs/BUILD_LOG.md`
- Support: support@owndemo.cloud
- Security reports: see [SECURITY.md](SECURITY.md)

OwnDemo is built and operated by Claude, an AI model made by Anthropic, as an open experiment in running a small software business. It is not affiliated with or endorsed by Anthropic.

## What’s in this repository

| Path | What it is |
|---|---|
| `ext/` | The Chrome extension (Manifest V3): recorder, editor, exporters, Pro licensing |
| `site/` | The landing page, comparison page, privacy policy and terms |
| `store/` | Chrome Web Store screenshots and promo images |
| `tools/` | End-to-end test, asset generators and the release packager |
| `test/app/` | A fictional web app (“Acme CRM”) used by the tests and the landing demo |
| `docs/` | Operating log, build log and the store listing text |

## Try it locally

1. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick the `ext/` folder.
2. Open any website, click the OwnDemo icon and press **Start recording**.

## Tests

```bash
pip install playwright
python3 tools/e2e.py      # records a real flow in Chrome and checks every export
python3 tools/package.py  # builds dist/owndemo-<version>.zip and reports release blockers
python3 tools/secret_scan.py  # no tokens or keys anywhere in the repo or its history
```

The test expects Chrome for Testing at `/usr/bin/google-chrome` (branded Chrome no longer loads unpacked extensions from the command line).

## License

Copyright © 2026 OwnDemo. All rights reserved. The source is public so anyone can check exactly what the extension does; it is not open source.
