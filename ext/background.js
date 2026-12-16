import * as db from './db.js';

const STATE_KEY = 'od-rec';
const CAPTURE_GAP_MS = 520; // Chrome allows ~2 captureVisibleTab calls per second
const MAX_IMAGE_WIDTH = 1920;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Keep stored data (license key, settings) out of reach of content scripts, which run inside web
// pages. Content scripts get the one setting they need by asking here ('od-hello').
try {
  const p = chrome.storage.local.setAccessLevel && chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
  if (p && p.catch) p.catch(() => {});
} catch {}

// Chrome's guidance: treat messages from content scripts as possibly forged by the page. Only
// OwnDemo's own pages (popup, editor, settings) may start, stop or discard a recording.
const EXT_ORIGIN = new URL(chrome.runtime.getURL('')).origin;
function fromExtensionPage(sender) {
  if (!sender || sender.id !== chrome.runtime.id) return false;
  if (sender.origin) return sender.origin === EXT_ORIGIN;
  return typeof sender.url === 'string' && sender.url.startsWith(EXT_ORIGIN + '/');
}
const PAGE_MESSAGES = new Set(['od-step', 'od-input', 'od-hello']);

// Shape-check what a content script sends before it is stored.
const str = (v, max) => (typeof v === 'string' ? v : '').slice(0, max);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const box = (r) => (r && typeof r === 'object' ? { x: num(r.x), y: num(r.y), w: num(r.w), h: num(r.h) } : null);
const boxes = (a, max, typed) =>
  Array.isArray(a)
    ? a.slice(0, max).map((r) => (typed ? { ...box(r), type: str(r && r.type, 12) } : box(r)))
    : [];
function cleanPageMessage(msg) {
  const vp = msg.viewport && typeof msg.viewport === 'object' ? msg.viewport : {};
  return {
    titleText: str(msg.titleText, 300) || 'Click here',
    point: msg.point && typeof msg.point === 'object' ? { x: num(msg.point.x), y: num(msg.point.y) } : null,
    rect: box(msg.rect),
    viewport: { w: Math.max(1, num(vp.w)), h: Math.max(1, num(vp.h)), dpr: num(vp.dpr) || 1 },
    sensitive: boxes(msg.sensitive, 300, true),
    passwords: boxes(msg.passwords, 100, false),
    url: str(msg.url, 4096),
    pageTitle: str(msg.pageTitle, 300),
    sig: str(msg.sig, 600) || null,
    sent: msg.sent === true,
  };
}

async function getState() {
  const r = await chrome.storage.session.get(STATE_KEY);
  return r[STATE_KEY] || null;
}
async function setState(s) {
  await chrome.storage.session.set({ [STATE_KEY]: s });
}
async function clearState() {
  await chrome.storage.session.remove(STATE_KEY);
}

// All captures and step writes run one at a time, in order.
let queue = Promise.resolve();
function enqueue(fn) {
  const p = queue.then(fn, fn);
  queue = p.catch(() => {});
  return p;
}

let lastCaptureAt = 0;
async function capture(windowId, beforeShot) {
  const wait = CAPTURE_GAP_MS - (Date.now() - lastCaptureAt);
  if (wait > 0) await sleep(wait);
  if (beforeShot) await beforeShot();
  const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: 'png' });
  lastCaptureAt = Date.now();
  return dataUrl;
}

async function toStoredImage(dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const bmp = await createImageBitmap(blob);
  const scale = bmp.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / bmp.width : 1;
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const out = await canvas.convertToBlob({ type: 'image/webp', quality: 0.92 });
  return { blob: out, w, h };
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
function normRect(r, vp) {
  const x = clamp01(r.x / vp.w);
  const y = clamp01(r.y / vp.h);
  const x2 = clamp01((r.x + r.w) / vp.w);
  const y2 = clamp01((r.y + r.h) / vp.h);
  return { x, y, w: Math.max(0, x2 - x), h: Math.max(0, y2 - y) };
}

async function setBadge(on) {
  await chrome.action.setBadgeText({ text: on ? 'REC' : '' });
  if (on) await chrome.action.setBadgeBackgroundColor({ color: '#E11D48' });
}

async function injectContent(tabId) {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
    return true;
  } catch (e) {
    return false; // browser pages, the Web Store, PDFs, etc. cannot be scripted
  }
}

async function touchGuide(guideId, stepCount) {
  const g = await db.getGuide(guideId);
  if (!g) return;
  g.updatedAt = Date.now();
  g.stepCount = stepCount;
  await db.putGuide(g);
}

function pageName(title, url) {
  if (title && title.trim()) return title.trim().slice(0, 80);
  try {
    return new URL(url).hostname;
  } catch {
    return 'the page';
  }
}

// Is the tab still showing the page the click happened on?
async function samePage(tabId, url) {
  if (!url) return true;
  try {
    const t = await chrome.tabs.get(tabId);
    return !t.url || t.url === url;
  } catch {
    return false;
  }
}

async function captureWithRetry(windowId, beforeShot) {
  let lastErr = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      return await capture(windowId, beforeShot);
    } catch (e) {
      lastErr = e;
      await sleep(350); // the page is probably navigating; try again once it has painted
    }
  }
  throw lastErr;
}

// A screenshot shows whichever tab is on screen in the window, so take one only while that is the
// recorded tab. Otherwise a step could carry a picture of another tab (one the user switched to).
async function tabOnScreen(tabId) {
  if (!tabId) return true;
  try {
    return (await chrome.tabs.get(tabId)).active;
  } catch {
    return false;
  }
}

async function addCapturedStep(windowId, data) {
  const st0 = await getState();
  const tabId = st0 && st0.tabId;
  if (!(await tabOnScreen(tabId))) return { ok: false, reason: 'tab not on screen' };
  // Checked right before the shot, after the wait for Chrome's capture limit (CAPTURE_GAP_MS): a fast
  // single-page app can move to its next screen during that wait. Then the hotspot would point at
  // the wrong thing, so the step is kept for the user to review instead.
  let stale = false;
  const dataUrl = await captureWithRetry(windowId, async () => {
    stale = tabId ? !(await samePage(tabId, data.url)) : false;
  });
  if (!(await tabOnScreen(tabId))) return { ok: false, reason: 'tab not on screen' };
  const img = await toStoredImage(dataUrl);
  const st = await getState();
  if (!st || !st.recording) return { ok: false, reason: 'stopped' };
  const order = (st.order || 0) + 1;
  const vp = data.viewport || { w: 1, h: 1 };
  const step = {
    id: db.uid(),
    guideId: st.guideId,
    order,
    kind: data.kind,
    title: data.title || 'Click here',
    description: '',
    url: data.url || '',
    pageTitle: data.pageTitle || '',
    hotspot: data.point ? { x: clamp01(data.point.x / vp.w), y: clamp01(data.point.y / vp.h) } : null,
    target: data.rect ? normRect(data.rect, vp) : null,
    redactions: [],
    hideHotspot: !data.point || stale,
    sensitive: stale ? [] : (data.sensitive || []).map((r) => ({ ...normRect(r, vp), type: r.type })),
    passwords: stale ? [] : (data.passwords || []).map((r) => normRect(r, vp)),
    needsReview: stale,
    image: img.blob,
    imageW: img.w,
    imageH: img.h,
    sig: data.sig || null,
    createdAt: Date.now(),
  };
  await db.putStep(step);
  await setState({ ...st, order, lastSig: data.sig || null, lastStepId: step.id });
  await touchGuide(st.guideId, order);
  return { ok: true, stepId: step.id };
}

export async function startRecording(tabId) {
  const existing = await getState();
  if (existing && existing.recording) return { ok: true, guideId: existing.guideId, already: true };
  const tab = await chrome.tabs.get(tabId);
  const now = Date.now();
  const guide = {
    id: db.uid(),
    title: `How to use ${pageName(tab.title, tab.url)}`.slice(0, 90),
    createdAt: now,
    updatedAt: now,
    stepCount: 0,
    settings: {},
  };
  await db.putGuide(guide);
  await setState({ recording: true, guideId: guide.id, tabId, windowId: tab.windowId, order: 0, lastSig: null, lastStepId: null, startedAt: now });
  await setBadge(true);
  const injected = await injectContent(tabId);
  if (!injected) {
    await clearState();
    await setBadge(false);
    await db.deleteGuide(guide.id);
    return { ok: false, error: 'OwnDemo can’t record this page. Open a regular website and try again.' };
  }
  let scan = null;
  try {
    scan = await chrome.tabs.sendMessage(tabId, { type: 'od-scan' });
  } catch {}
  await enqueue(() =>
    addCapturedStep(tab.windowId, {
      kind: 'start',
      title: `Start on ${pageName(tab.title, tab.url)}`,
      url: tab.url,
      pageTitle: tab.title,
      viewport: (scan && scan.viewport) || { w: 1, h: 1 },
      sensitive: scan ? scan.sensitive : [],
      passwords: scan ? scan.passwords : [],
    })
  );
  return { ok: true, guideId: guide.id };
}

export async function stopRecording({ openEditor = true } = {}) {
  const st = await getState();
  if (!st || !st.recording) return { ok: false };
  await enqueue(async () => {}); // let pending captures finish
  await clearState();
  await setBadge(false);
  try {
    await chrome.tabs.sendMessage(st.tabId, { type: 'od-stop' });
  } catch {}
  const steps = await db.getSteps(st.guideId);
  if (steps.length === 0) {
    await db.deleteGuide(st.guideId);
    return { ok: true, guideId: null, empty: true };
  }
  if (openEditor) {
    await chrome.tabs.create({ url: chrome.runtime.getURL(`editor.html?guide=${st.guideId}`) });
  }
  return { ok: true, guideId: st.guideId };
}

export async function discardRecording() {
  const st = await getState();
  if (!st || !st.recording) return { ok: false };
  await enqueue(async () => {});
  await clearState();
  await setBadge(false);
  try {
    await chrome.tabs.sendMessage(st.tabId, { type: 'od-stop' });
  } catch {}
  await db.deleteGuide(st.guideId);
  return { ok: true };
}

// Steps come only from the content script in the top frame of the tab being recorded.
const fromRecordedTab = (sender, st) => !!(st && st.recording && sender.tab && sender.tab.id === st.tabId && sender.frameId === 0);

// Page messages join the queue the moment they arrive, so steps keep the order the user acted in
// (the content script sends without waiting for earlier screenshots).
function handleClick(raw, sender) {
  const msg = cleanPageMessage(raw);
  return enqueue(async () => {
    const st = await getState();
    if (!fromRecordedTab(sender, st)) return { ok: false };
    return addCapturedStep(sender.tab.windowId, {
      kind: 'click',
      title: msg.titleText,
      point: msg.point,
      rect: msg.rect,
      viewport: msg.viewport,
      sensitive: msg.sensitive,
      passwords: msg.passwords,
      url: msg.url,
      pageTitle: msg.pageTitle,
      sig: msg.sig,
    });
  });
}

function handleInput(raw, sender) {
  const msg = cleanPageMessage(raw);
  return enqueue(async () => {
    const cur = await getState();
    if (!fromRecordedTab(sender, cur)) return { ok: false };
    if (cur.lastStepId && cur.lastSig && cur.lastSig === msg.sig) {
      const step = await db.getStep(cur.lastStepId);
      // Typing goes into the step of the click on that field. A second message sent from the same
      // chat box gets a step of its own.
      if (step && !(msg.sent && step.kind === 'input')) {
        step.title = msg.titleText;
        step.kind = 'input';
        await db.putStep(step);
        return { ok: true, merged: true };
      }
    }
    const r = msg.rect;
    return addCapturedStep(sender.tab.windowId, {
      kind: 'input',
      title: msg.titleText,
      point: r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null,
      rect: r,
      viewport: msg.viewport,
      sensitive: msg.sensitive,
      passwords: msg.passwords,
      url: msg.url,
      pageTitle: msg.pageTitle,
      sig: msg.sig,
    });
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const type = msg && msg.type;
  if (!fromExtensionPage(sender) && !PAGE_MESSAGES.has(type)) {
    sendResponse({ ok: false, error: 'not allowed' });
    return false;
  }
  (async () => {
    switch (type) {
      case 'od-start':
        return startRecording(msg.tabId);
      case 'od-stop':
        return stopRecording({ openEditor: msg.openEditor !== false });
      case 'od-discard':
        return discardRecording();
      case 'od-state':
        return { state: await getState() };
      case 'od-step':
        return handleClick(msg, sender);
      case 'od-input':
        return handleInput(msg, sender);
      case 'od-hello': {
        const st = await getState();
        const settings = (await chrome.storage.local.get('od-settings'))['od-settings'] || {};
        return { recording: !!(st && st.recording && sender.tab && sender.tab.id === st.tabId), maskTyped: !!settings.maskTyped };
      }
      default:
        return undefined;
    }
  })().then(sendResponse, (e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
  return true;
});

chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.status !== 'complete') return;
  const st = await getState();
  if (!st || !st.recording || st.tabId !== tabId) return;
  await injectContent(tabId);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const st = await getState();
  if (st && st.recording && st.tabId === tabId) await stopRecording({ openEditor: true });
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'toggle-recording') return;
  const st = await getState();
  if (st && st.recording) {
    await stopRecording({ openEditor: true });
    return;
  }
  const granted = await chrome.permissions.contains({ origins: ['<all_urls>'] });
  if (!granted) {
    await chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });
    return;
  }
  const target = tab && tab.id ? tab : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  if (target && target.id) await startRecording(target.id);
});

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });
  }
});

chrome.runtime.onStartup.addListener(async () => {
  // A browser restart ends any recording that was in progress.
  await clearState();
  await setBadge(false);
});

// Exposed for automated tests.
globalThis.OD = { startRecording, stopRecording, discardRecording, getState };
