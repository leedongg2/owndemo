import { CONFIG } from './config.js';

const KEY = 'od-license';
const API = 'https://api.polar.sh/v1/customer-portal/license-keys';
const REVALIDATE_AFTER = 14 * 864e5; // check again every two weeks
const OFFLINE_GRACE = 60 * 864e5;    // keep Pro working offline for 60 days

export const licensingConfigured = () => !!CONFIG.POLAR_ORG_ID && !CONFIG.POLAR_ORG_ID.startsWith('REPLACE');

export async function getLicense() {
  const r = await chrome.storage.local.get(KEY);
  return r[KEY] || null;
}

async function post(path, body) {
  const res = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { res, data };
}

function friendlyError(res, data) {
  if (res.status === 404) return 'That license key wasn’t found. Check for typos and try again.';
  if (res.status === 403) return (data && data.detail) || 'This key has reached its activation limit.';
  if (res.status === 422) return 'That doesn’t look like a valid license key.';
  return `Couldn’t check the key right now (error ${res.status}). Please try again later.`;
}

export async function activate(rawKey) {
  if (!licensingConfigured()) throw new Error('Pro licenses aren’t on sale yet. Thanks for your interest!');
  const key = rawKey.trim();
  if (!key) throw new Error('Paste your license key first.');

  let { res, data } = await post('validate', { key, organization_id: CONFIG.POLAR_ORG_ID });
  if (!res.ok) throw new Error(friendlyError(res, data));
  if (data.status !== 'granted') throw new Error(`This key is ${data.status}.`);
  if (data.expires_at && new Date(data.expires_at) < new Date()) throw new Error('This key has expired.');

  let activationId = null;
  if (data.limit_activations) {
    const a = await post('activate', {
      key,
      organization_id: CONFIG.POLAR_ORG_ID,
      label: `OwnDemo on ${navigator.userAgentData?.platform || navigator.platform || 'browser'}`,
    });
    if (!a.res.ok) throw new Error(friendlyError(a.res, a.data));
    activationId = a.data.id;
  }

  const lic = {
    key,
    status: 'granted',
    validatedAt: Date.now(),
    activationId,
    licenseId: data.id,
    customerEmail: data.customer && data.customer.email ? data.customer.email : null,
  };
  await chrome.storage.local.set({ [KEY]: lic });
  return lic;
}

export async function deactivate() {
  const lic = await getLicense();
  if (lic && lic.activationId && licensingConfigured()) {
    try {
      await post('deactivate', { key: lic.key, organization_id: CONFIG.POLAR_ORG_ID, activation_id: lic.activationId });
    } catch {}
  }
  await chrome.storage.local.remove(KEY);
}

async function revalidate(lic) {
  try {
    const body = { key: lic.key, organization_id: CONFIG.POLAR_ORG_ID };
    if (lic.activationId) body.activation_id = lic.activationId;
    const { res, data } = await post('validate', body);
    if (res.ok && data.status === 'granted') {
      lic.validatedAt = Date.now();
      await chrome.storage.local.set({ [KEY]: lic });
      return true;
    }
    if (res.status === 404 || (res.ok && data.status !== 'granted')) {
      lic.status = res.ok ? data.status : 'not_found';
      await chrome.storage.local.set({ [KEY]: lic });
      return false;
    }
  } catch {}
  return null; // offline or server error: keep current state
}

export async function isPro() {
  const lic = await getLicense();
  if (!lic || lic.status !== 'granted') return false;
  const age = Date.now() - (lic.validatedAt || 0);
  if (age > REVALIDATE_AFTER && licensingConfigured()) {
    const ok = await revalidate(lic);
    if (ok === false) return false;
    if (ok === null && age > OFFLINE_GRACE) return false;
  }
  return true;
}
