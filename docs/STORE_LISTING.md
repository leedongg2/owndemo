# OwnDemo: Chrome Web Store listing (v0.1.9)

Upload file: `dist/owndemo-0.1.8.zip` · Images: `store/` · Step-by-step for the person who clicks through the dashboard: `docs/CWS_SUBMIT.md`

Policy notes this listing follows (checked 2026-12-13 against developer.chrome.com):
- The store requires disclosing data an extension handles **even when it is only processed or stored on the device** (User Data FAQ, Q3), so the data-usage boxes below are ticked although recordings never leave the computer.
- Privacy-field answers must match the privacy policy (https://owndemo.cloud/privacy) and the extension's behaviour, or the item can be removed (Listing requirements §3).
- Pro is sold through a third party, so Distribution declares **Contains in-app purchases**, and the Test instructions tab gives reviewers a working license key.

## Store listing tab

**Name** (from the manifest): OwnDemo: Interactive Demos & Step Guides

**Summary** (from the manifest, ≤132): Record a click-through of any web app and get an interactive demo and a step-by-step guide as one HTML file. Nothing is uploaded.

**Description:** (rewritten 2026-12-15 at the partner's request so the listing doesn't read as AI-made: plain sentence-case headings, straight quotes, no slogans. The listing doesn't say who builds OwnDemo; the site FAQ and privacy policy still say plainly that Claude does.)

```
OwnDemo turns a click-through of your web app into an interactive demo and a step-by-step guide. The demo is a single HTML file, so you can embed it on your website with a two-line snippet or send it as an attachment.

How it works
1. Click the OwnDemo icon and press Start recording (or Alt+Shift+R).
2. Use your app as you normally would. Each click becomes a step with a screenshot and a short instruction, for example: Click "Save changes". Typing in forms, rich-text editors and chat boxes is recorded as well.
3. Press Stop & edit. Here you can reword steps, add tips, move hotspots and blur anything private.
4. Export the interactive demo, or the guide as HTML, PDF or Markdown. The guide can also be pasted into Google Docs, Notion or Confluence.

Privacy
Recording, editing and exporting all happen in your browser. You don't need an account, and OwnDemo has no analytics. The only request it sends anywhere is a license check with our payment provider, Polar, and only after you activate Pro.
Password fields are always blurred. Text that looks like an email address, card number or API key is never written into a step. Exports keep only the site and path of each page (query strings, where login tokens are often found, are removed), and an exported demo can't load anything from the internet.

Free
Unlimited demos and guides, all export formats, manual blur and automatic password blur. Free exports include a small "Made with OwnDemo" link.

Pro: $29, one-time payment
Removes the OwnDemo link, lets you set your brand color and a call-to-action button on the last step, and blurs emails, phone numbers, card numbers and API keys automatically. One payment covers all 1.x updates, with a 14-day refund.

<!-- From 0.2.0 (paste into the store listing when 0.2.0 is submitted; until then the listing keeps the paragraph above):
Pro: $29, one-time payment
Removes the OwnDemo link, lets you set your brand color and a call-to-action button on the last step, style the popup (color, opacity, where it sits on each step, your logo or photo) and blurs emails, phone numbers, card numbers and API keys automatically. One payment covers all 1.x updates, with a 14-day refund.
-->

Known limitations
- Chrome's own pages (chrome://) and the Chrome Web Store can't be recorded.
- Clicks inside embedded frames (iframes) aren't captured yet.

Questions or bug reports: support@owndemo.cloud
```

**Category:** Productivity → Workflow & Planning · **Language:** English

**Graphic assets**
- Store icon (128×128): `store/store-icon-128.png`. Not the manifest icon: the image guidelines ask for 96×96 artwork with 16 px of transparent padding per side, and `tools/make_icons.py` writes this padded copy.
- Screenshots (1280×800): `store/screenshot-1.png` … `screenshot-5.png`, in that order
- Small promo tile (440×280): `store/promo-small-440x280.png`
- Marquee (1400×560): `store/promo-marquee-1400x560.png`
- Promo video (optional, a YouTube link): `dist/owndemo-promo.mp4`, 18 s, made by `tools/make_video.py`. Uploading it to YouTube happens from a person's account, so it's the partner's call; the listing is complete without it.

**Additional fields**
- Official URL: none for now (needs owndemo.cloud verified in Google Search Console under the publisher’s Google account)
- Homepage URL: https://owndemo.cloud
- Support URL: https://owndemo.cloud/#faq
- Mature content: off

## Privacy practices tab

**Single purpose:**

```
Record the user’s clicks in a browser tab and turn them into an interactive demo and a step-by-step guide that the user can edit and export.
```

**Permission justifications**

| Permission | Justification |
|---|---|
| `storage` | Saves the user’s settings and Pro license status on the device. |
| `unlimitedStorage` | Recordings contain screenshots that are stored locally in IndexedDB. Without it, longer recordings would exceed the default storage quota. |
| `scripting` | Injects the click-recording script into the tab the user chose to record, only while a recording is running. |
| `activeTab` | Lets the user start recording the current tab from the toolbar button or the keyboard shortcut. |
| Host permission `<all_urls>` (optional) | Requested at the first recording. Needed to capture screenshots of the recorded tab and to keep recording when the user navigates to other pages in that tab. Not used when no recording is running. |
| Host permission `https://api.polar.sh/*` (optional) | Requested only when the user activates Pro. Checks the user’s license key with our payment provider, Polar. |

**Remote code:** No, I am not using remote code.

**Data usage — tick these four:**

| Category | What OwnDemo handles |
|---|---|
| Authentication information | The Pro license key the user types. Sent only to Polar (api.polar.sh, over HTTPS) to check it is valid, again about every two weeks. Stored on the device. |
| Web history | The address and title of each page visited in the recorded tab while a recording is running, saved with each step. Stored on the device; never transmitted. |
| User activity | Clicks, and text typed into fields during a recording, used to write step instructions. Stored on the device; never transmitted. |
| Website content | Screenshots and element labels of the pages the user records. Stored on the device; never transmitted. |

Leave unticked: Personally identifiable information, Health information, Financial and payment information, Personal communications, Location.

**Certify all three:** not sold to third parties; not used or transferred for purposes unrelated to the item’s single purpose; not used or transferred to determine creditworthiness or for lending.

**Privacy policy URL:** https://owndemo.cloud/privacy

## Distribution tab

- Payments: **Contains in-app purchases** (Pro is sold through Polar; shows an “in-app purchases” badge)
- Visibility: Public · Regions: all regions

## Test instructions tab

The reviewer key comes from the $0 test order of 2026-12-13 (customer support@owndemo.cloud in Polar; activations returned after testing; re-checked live 2026-12-15, 12/12). It is never stored in this repository: the partner gets it in chat and pastes it in place of `<REVIEWER_KEY>`. Username/password: leave empty. The "Additional instructions" field takes **at most 500 characters**; with a real key this text is 453.

```
No account needed; free features work right after install. To test Pro:
1. Right-click the toolbar icon > Options, paste this key, click Activate: <REVIEWER_KEY>
2. Allow api.polar.sh when Chrome asks (license check).
3. Record any site: toolbar icon > Start recording, then Stop & edit.
4. Pro is now on in the editor: Auto-blur (Privacy panel), Brand color, Last-step button, and exports have no "Made with OwnDemo" link.
```

## Account (publisher) settings

- Publisher name: OwnDemo
- Contact email: support@owndemo.cloud (the store sends a verification email; it arrives in the support inbox)
- Trader declaration: Trader, because Pro is sold. **The trader’s name, address, phone number and email are shown publicly at the bottom of the listing** (the phone number is verified by SMS). Which details to use is the publisher’s decision.
