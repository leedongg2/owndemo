// Values filled in at launch. Until POLAR_ORG_ID is set, Pro activation shows a friendly message.
export const CONFIG = {
  VERSION: '0.1.0',
  POLAR_ORG_ID: 'REPLACE_WITH_POLAR_ORG_ID',
  CHECKOUT_URL: 'https://getowndemo.netlify.app/#pricing',
  SITE_URL: 'https://getowndemo.netlify.app',
  SUPPORT_EMAIL: '', // set once the support inbox exists
  PRICE_LABEL: '$29 one-time',
};

export const DEFAULT_SETTINGS = {
  maskTyped: false,      // hide typed text in step titles
  autoRedact: true,      // Pro: blur detected emails, phone numbers, card numbers, API keys
  accent: '#6D5DFC',     // Pro: brand color in exported demos and guides
  ctaLabel: '',          // Pro: button on the last step of a demo
  ctaUrl: '',
};

export async function getSettings() {
  const r = await chrome.storage.local.get('od-settings');
  return { ...DEFAULT_SETTINGS, ...(r['od-settings'] || {}) };
}

export async function saveSettings(patch) {
  const cur = await getSettings();
  const next = { ...cur, ...patch };
  await chrome.storage.local.set({ 'od-settings': next });
  return next;
}
