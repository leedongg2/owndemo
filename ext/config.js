// Launch values. POLAR_ORG_ID and the checkout link are public identifiers (no secrets here).
export const CONFIG = {
  VERSION: '0.1.0',
  POLAR_ORG_ID: '7c8c6bc1-0e61-4c28-b1df-8df2f4ce1ac4',
  CHECKOUT_URL: 'https://buy.polar.sh/polar_cl_IXXyGnu8sQBB2x3rx3u7lWAYK3SC8P7VH0YcB3ER5E1',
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
