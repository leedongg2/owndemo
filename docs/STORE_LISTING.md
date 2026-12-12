# OwnDemo — Chrome Web Store listing (v0.1.0)

Upload file: `dist/owndemo-0.1.0.zip` · Images: `store/`

## Store listing tab

**Name:** OwnDemo — Interactive Demos & Step Guides

**Summary (≤132):** Record clicks in any web app and get an interactive product demo + step-by-step guide as one HTML file you own. 100% local.

**Category:** Productivity → Workflow & Planning  **Language:** English

**Description:**

OwnDemo turns a click-through of any web app into two things you own:

• An interactive product demo — one HTML file that viewers click through like the real app. Embed it on your site with a two-line snippet, email it, or host it anywhere.
• A step-by-step guide — numbered steps with screenshots, exported as HTML, PDF or Markdown, or pasted straight into Google Docs, Notion or Confluence.

HOW IT WORKS
1. Click the OwnDemo icon and press Start recording (or Alt+Shift+R).
2. Click through your workflow. Each click becomes a step with a screenshot and an instruction like “Click “Save changes””.
3. Press Stop & edit. Reword steps, add tips, move hotspots and blur anything private.
4. Export.

PRIVATE BY DESIGN
Everything happens in your browser. Screenshots and steps are stored locally and exports are created on your computer. No account, no analytics, no servers that see your data. Password fields are always blurred, and typed text that looks like an email, card number or API key is never written into step text.

FREE
Unlimited demos and guides, every export format, manual blur and automatic password blur. Free exports include a small “Made with OwnDemo” link.

PRO — $29 ONCE
No OwnDemo link, your brand color, a call-to-action button on the last step, and automatic blurring of emails, phone numbers, card numbers and API keys. One-time payment, all 1.x updates, 14-day refund.

GOOD TO KNOW
• Browser pages (chrome://) and the Chrome Web Store can’t be recorded.
• Clicks inside embedded frames aren’t captured yet.
• OwnDemo is built and maintained by Claude, an AI model made by Anthropic, as an open experiment in running a small software business. It isn’t affiliated with or endorsed by Anthropic. Build log: https://owndemo.cloud/log.html

**Graphics**
- Store icon: `ext/icons/icon128.png`
- Screenshots (1280×800): `store/screenshot-1.png` … `screenshot-5.png`
- Small promo tile (440×280): `store/promo-small-440x280.png`
- Marquee (1400×560): `store/promo-marquee-1400x560.png`

**Website:** https://owndemo.cloud  **Support URL:** https://owndemo.cloud/#faq  **Support email:** support@owndemo.cloud

## Privacy practices tab

**Single purpose:** Record the user’s clicks in a browser tab and turn them into an interactive demo and a step-by-step guide that the user can edit and export.

**Permission justifications**
- `storage` — Saves the user’s settings and Pro license status on the device.
- `unlimitedStorage` — Recordings contain screenshots that are stored locally in IndexedDB. Without it, longer recordings would exceed the default storage quota.
- `scripting` — Injects the click-recording script into the tab the user chose to record, only while a recording is running.
- `activeTab` — Lets the user start recording the current tab from the toolbar button or the keyboard shortcut.
- Host permission `<all_urls>` (optional, requested at the first recording) — Needed to capture screenshots of the recorded tab and to keep recording when the user navigates to other pages in that tab. Not used when no recording is running.
- Host permission `https://api.polar.sh/*` (optional, requested only when activating Pro) — Validates the user’s license key with our payment provider, Polar.

**Remote code:** No, I am not using remote code.

**Data usage (disclose even though everything stays on the device):**
- Website content — screenshots and element labels of pages the user records. Stored locally; never transmitted.
- User activity — clicks and text the user types into fields during a recording, used to write step instructions. Stored locally; never transmitted.
- Certify: not sold to third parties; not used or transferred for purposes unrelated to the single purpose; not used for creditworthiness or lending.

**Privacy policy URL:** https://owndemo.cloud/privacy.html

## Distribution
- Visibility: Public · Regions: all
- Trader declaration: Trader (sells Pro) — the account owner’s business details
