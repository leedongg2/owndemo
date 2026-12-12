// Asks for a Chrome Web Store rating once, after the third successful export.
// Nothing is offered or unlocked in return: the store's policy forbids incentivized reviews.
// Only shown to people who installed from the store, so the link always points at a real listing.

const KEY = 'od-rate';
export const RATE_AFTER = 3;

export function reviewUrl(id = chrome.runtime.id) {
  return `https://chromewebstore.google.com/detail/${id}/reviews`;
}

async function read() {
  return (await chrome.storage.local.get(KEY))[KEY] || { exports: 0, asked: false };
}

// Counts one successful export. Resolves true when it's time to ask (once, store installs only).
export async function noteExport() {
  const r = await read();
  r.exports = (r.exports || 0) + 1;
  await chrome.storage.local.set({ [KEY]: r });
  if (r.asked || r.exports < RATE_AFTER) return false;
  let installType = 'unknown';
  try {
    installType = (await chrome.management.getSelf()).installType;
  } catch {}
  return installType === 'normal';
}

export async function markAsked() {
  const r = await read();
  r.asked = true;
  await chrome.storage.local.set({ [KEY]: r });
}
