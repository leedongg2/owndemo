import * as db from './db.js';
import { CONFIG, getSettings } from './config.js';
import { isPro } from './license.js';
import { buildDemoHTML, buildGuideHTML, buildMarkdownZip, buildClipboardHTML, embedSnippet, download, slug, validAccent } from './export.js';
import { noteExport, markAsked, reviewUrl } from './rate.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const guideId = params.get('guide');

let guide = null;
let steps = [];
let sel = 0;
let pro = false;
let settings = null;
let tool = null; // 'blur' | 'hotspot' | null
const thumbs = new Map();

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const pct = (v) => `${(v * 100).toFixed(3)}%`;

function el(tag, cls) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  return n;
}

let toastTimer = null;
function toast(text, ms = 2400) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = el('div', 'toast');
    document.body.append(t);
  }
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.hidden = true;
  }, ms);
}

// ---------- Saving ----------
const pending = new Map(); // key -> { timer, fn }
function setSaved(saving) {
  $('saved').textContent = saving ? 'Saving…' : 'Saved';
}
function saveLater(key, fn, ms = 350) {
  setSaved(true);
  const prev = pending.get(key);
  if (prev) clearTimeout(prev.timer);
  const entry = { fn, timer: null };
  entry.timer = setTimeout(async () => {
    pending.delete(key);
    await fn();
    if (!pending.size) setSaved(false);
  }, ms);
  pending.set(key, entry);
}
async function flushSaves() {
  const entries = [...pending.values()];
  pending.clear();
  for (const e of entries) {
    clearTimeout(e.timer);
    await e.fn();
  }
  if (guide) setSaved(false);
}
async function saveGuide() {
  guide.updatedAt = Date.now();
  guide.stepCount = steps.length;
  await db.putGuide(guide);
}
async function saveStep(s) {
  await db.putStep(s);
  await saveGuide();
}
const saveCurrentLater = (s) => saveLater(`step-${s.id}`, () => saveStep(s));

window.addEventListener('beforeunload', (e) => {
  if (pending.size) {
    flushSaves();
    e.preventDefault();
  }
});

// ---------- Library ----------
async function renderLibrary() {
  document.title = 'Your demos — OwnDemo';
  $('library').hidden = false;
  const guides = await db.listGuides();
  const cards = $('cards');
  cards.textContent = '';
  $('libEmpty').hidden = guides.length > 0;
  for (const g of guides) {
    const first = (await db.getSteps(g.id))[0];
    const href = `editor.html?guide=${g.id}`;
    const card = el('div', 'gcard');
    const thumb = el('a', 'thumb');
    thumb.href = href;
    if (first && first.image) thumb.style.backgroundImage = `url("${URL.createObjectURL(first.image)}")`;
    const body = el('div', 'body');
    const a = el('a');
    a.href = href;
    a.textContent = g.title || 'Untitled demo';
    const meta = el('span', 'muted small');
    meta.textContent = `${g.stepCount || 0} steps · edited ${new Date(g.updatedAt).toLocaleString()}`;
    const row = el('div', 'row');
    const open = el('a', 'btn');
    open.href = href;
    open.textContent = 'Open';
    const del = el('button', 'btn ghost danger');
    del.textContent = 'Delete';
    del.addEventListener('click', async () => {
      if (!confirm(`Delete “${g.title}”? This can’t be undone.`)) return;
      await db.deleteGuide(g.id);
      renderLibrary();
    });
    row.append(open, del);
    body.append(a, meta, row);
    card.append(thumb, body);
    cards.append(card);
  }
}

// ---------- Editor ----------
const cur = () => steps[sel];

function thumbFor(s) {
  if (!thumbs.has(s.id)) thumbs.set(s.id, URL.createObjectURL(s.image));
  return thumbs.get(s.id);
}

function effOpts() {
  const gs = guide.settings || {};
  return {
    pro,
    autoRedact: gs.autoRedact ?? settings.autoRedact,
    accent: gs.accent || settings.accent,
    ctaLabel: gs.ctaLabel ?? settings.ctaLabel,
    ctaUrl: gs.ctaUrl ?? settings.ctaUrl,
  };
}
const autoOn = () => pro && !!effOpts().autoRedact;

function renderSteps() {
  const box = $('steps');
  box.textContent = '';
  steps.forEach((s, i) => {
    const item = el('div', `sitem${i === sel ? ' sel' : ''}`);
    item.draggable = true;
    const n = el('div', 'n');
    n.textContent = String(i + 1);
    const c = el('div', 'c');
    const img = el('img');
    img.alt = '';
    img.src = thumbFor(s);
    const t = el('div', 't');
    if (s.needsReview) {
      const w = el('span', 'warn');
      w.textContent = '!';
      w.title = 'Check this screenshot';
      t.append(w);
    }
    t.append(document.createTextNode(s.title));
    c.append(img, t);
    item.append(n, c);
    item.addEventListener('click', () => select(i));
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', String(i));
      e.dataTransfer.effectAllowed = 'move';
    });
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      item.classList.add('drag-over');
    });
    item.addEventListener('dragleave', () => item.classList.remove('drag-over'));
    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over');
      moveStep(Number(e.dataTransfer.getData('text/plain')), i);
    });
    box.append(item);
  });
}

function select(i) {
  sel = Math.max(0, Math.min(steps.length - 1, i));
  renderSteps();
  renderStage();
  const node = $('steps').children[sel];
  if (node) node.scrollIntoView({ block: 'nearest' });
}

function fitStage() {
  const s = cur();
  if (!s) return;
  const maxW = $('stagebox').clientWidth;
  const maxH = Math.max(260, window.innerHeight * 0.58);
  const w = Math.min(maxW, maxH * (s.imageW / s.imageH));
  $('shotwrap').style.width = `${Math.round(w)}px`;
}

function placeBox(node, r) {
  node.style.left = pct(r.x);
  node.style.top = pct(r.y);
  node.style.width = pct(r.w);
  node.style.height = pct(r.h);
}

function renderStage() {
  const s = cur();
  if (!s) return;
  $('shot').src = thumbFor(s);
  $('stepno').textContent = `Step ${sel + 1} of ${steps.length}`;
  $('stepTitle').value = s.title || '';
  $('stepDesc').value = s.description || '';
  $('stepUrl').textContent = s.url || '';
  $('noHotspot').checked = !!s.hideHotspot || !s.hotspot;
  $('up').disabled = sel === 0;
  $('down').disabled = sel === steps.length - 1;
  $('review').hidden = !s.needsReview;
  fitStage();
  renderOverlay();
}

function renderOverlay() {
  const s = cur();
  const ov = $('overlay');
  ov.textContent = '';
  ov.className = `overlay${tool ? ` tool-${tool}` : ''}`;
  if (!s) return;

  if (s.target && s.hotspot && !s.hideHotspot) {
    const t = el('div', 'target');
    placeBox(t, s.target);
    ov.append(t);
  }
  for (const r of s.passwords || []) {
    const b = el('div', 'rbox auto');
    b.title = 'Password field — always blurred';
    placeBox(b, r);
    ov.append(b);
  }
  const off = new Set(s.sensitiveOff || []);
  (s.sensitive || []).forEach((r, i) => {
    const active = autoOn() && !off.has(i);
    const b = el('div', `rbox auto${active ? '' : ' off'}`);
    b.title = autoOn()
      ? active ? `Detected ${r.type} — click to keep it visible` : `Detected ${r.type} — click to blur it`
      : `Detected ${r.type} — auto-blur is a Pro feature (or drag “Blur area” over it)`;
    placeBox(b, r);
    b.addEventListener('pointerdown', (e) => {
      if (tool) return;
      e.stopPropagation();
      if (!autoOn()) {
        toast(pro ? 'Turn on auto-blur in the Privacy panel.' : 'Auto-blur is part of OwnDemo Pro. You can still drag “Blur area” over it.');
        return;
      }
      const set = new Set(s.sensitiveOff || []);
      if (set.has(i)) set.delete(i);
      else set.add(i);
      s.sensitiveOff = [...set];
      saveCurrentLater(s);
      renderOverlay();
    });
    ov.append(b);
  });
  (s.redactions || []).forEach((r, i) => {
    const b = el('div', 'rbox manual');
    placeBox(b, r);
    const x = el('button', 'x');
    x.textContent = '✕';
    x.title = 'Remove this blur';
    x.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      s.redactions.splice(i, 1);
      saveCurrentLater(s);
      renderOverlay();
    });
    b.append(x);
    ov.append(b);
  });
  if (s.hotspot && !s.hideHotspot) {
    const h = el('div', 'hot');
    h.style.left = pct(s.hotspot.x);
    h.style.top = pct(s.hotspot.y);
    h.title = 'Drag to move the hotspot';
    h.addEventListener('pointerdown', startHotDrag);
    ov.append(h);
  }
  renderDetected();
}

function renderDetected() {
  const s = cur();
  const here = s && s.sensitive ? s.sensitive.length : 0;
  const total = steps.reduce((n, x) => n + (x.sensitive ? x.sensitive.length : 0), 0);
  const p = $('detected');
  if (!total) {
    p.textContent = 'Nothing that looks sensitive was found.';
    p.className = 'small muted';
    return;
  }
  const lead = here
    ? `This step has ${here} item${here === 1 ? '' : 's'} that look${here === 1 ? 's' : ''} sensitive (dashed boxes).`
    : 'Nothing sensitive on this step.';
  let tail;
  if (!pro) tail = 'Pro blurs them automatically, or drag “Blur area” over them.';
  else if (autoOn()) tail = 'They’re blurred in every export. Click a box to keep it visible.';
  else tail = 'Turn on auto-blur to hide them.';
  p.textContent = `${lead} ${tail}`;
  p.className = 'small';
}

function normPoint(e) {
  const r = $('overlay').getBoundingClientRect();
  return { x: clamp01((e.clientX - r.left) / r.width), y: clamp01((e.clientY - r.top) / r.height) };
}
const rectFrom = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });

let drawing = null;
$('overlay').addEventListener('pointerdown', (e) => {
  const s = cur();
  if (!s) return;
  if (tool === 'hotspot') {
    s.hotspot = normPoint(e);
    s.hideHotspot = false;
    $('noHotspot').checked = false;
    saveCurrentLater(s);
    renderOverlay();
    return;
  }
  if (tool === 'blur') {
    e.preventDefault();
    const p = normPoint(e);
    drawing = { start: p, box: el('div', 'rbox preview') };
    placeBox(drawing.box, { x: p.x, y: p.y, w: 0, h: 0 });
    $('overlay').append(drawing.box);
    $('overlay').setPointerCapture(e.pointerId);
  }
});
$('overlay').addEventListener('pointermove', (e) => {
  if (drawing) placeBox(drawing.box, rectFrom(drawing.start, normPoint(e)));
});
$('overlay').addEventListener('pointerup', (e) => {
  if (!drawing) return;
  const r = rectFrom(drawing.start, normPoint(e));
  drawing.box.remove();
  drawing = null;
  if (r.w > 0.004 && r.h > 0.004) {
    const s = cur();
    if (!s.redactions) s.redactions = [];
    s.redactions.push(r);
    saveCurrentLater(s);
  }
  renderOverlay();
});

function startHotDrag(e) {
  if (tool === 'blur') return;
  e.stopPropagation();
  e.preventDefault();
  const s = cur();
  const node = e.currentTarget;
  node.setPointerCapture(e.pointerId);
  const move = (ev) => {
    const p = normPoint(ev);
    s.hotspot = p;
    node.style.left = pct(p.x);
    node.style.top = pct(p.y);
  };
  const up = () => {
    node.removeEventListener('pointermove', move);
    node.removeEventListener('pointerup', up);
    saveCurrentLater(s);
    renderOverlay();
  };
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', up);
}

function setTool(t) {
  tool = tool === t ? null : t;
  $('toolBlur').classList.toggle('on', tool === 'blur');
  $('toolHotspot').classList.toggle('on', tool === 'hotspot');
  renderOverlay();
}

async function renumber() {
  steps.forEach((s, i) => {
    s.order = i + 1;
  });
  setSaved(true);
  for (const s of steps) await db.putStep(s);
  await saveGuide();
  setSaved(false);
}

async function moveStep(from, to) {
  if (from === to || from < 0 || to < 0 || from >= steps.length || to >= steps.length) return;
  await flushSaves();
  const [m] = steps.splice(from, 1);
  steps.splice(to, 0, m);
  await renumber();
  select(to);
}

async function deleteStep() {
  if (steps.length <= 1) {
    toast('A demo needs at least one step.');
    return;
  }
  if (!confirm('Delete this step?')) return;
  await flushSaves();
  const [s] = steps.splice(sel, 1);
  await db.deleteStep(s.id);
  if (thumbs.has(s.id)) {
    URL.revokeObjectURL(thumbs.get(s.id));
    thumbs.delete(s.id);
  }
  await renumber();
  select(Math.min(sel, steps.length - 1));
}

function renderSide() {
  const o = effOpts();
  $('autoRedact').checked = pro && !!o.autoRedact;
  $('accent').value = validAccent(o.accent).toLowerCase();
  $('ctaLabel').value = o.ctaLabel || '';
  $('ctaUrl').value = o.ctaUrl || '';
  for (const id of ['autoRedact', 'accent', 'ctaLabel', 'ctaUrl']) {
    $(id).disabled = !pro;
    const holder = $(id).closest('label') || $(id);
    holder.classList.toggle('locked', !pro);
  }
  $('upsell').hidden = pro;
  $('buy').href = CONFIG.CHECKOUT_URL;
  $('buy').textContent = `Get Pro — ${CONFIG.PRICE_LABEL}`;
}

// ---------- Export ----------
function showModal(narrow) {
  $('modalbox').classList.toggle('narrow', !!narrow);
  $('modal').hidden = false;
}
function hideModal() {
  $('modal').hidden = true;
  $('modalBody').textContent = '';
}

function openSandbox(html, { print = false, title = 'Preview' } = {}) {
  const body = $('modalBody');
  body.textContent = '';
  const h = el('h2');
  h.textContent = title;
  body.append(h);
  if (print) {
    const p = el('p', 'muted small');
    p.textContent = 'In the print dialog, choose “Save as PDF” as the destination.';
    body.append(p);
  }
  const frame = el('iframe', 'preview');
  frame.addEventListener('load', () => frame.contentWindow.postMessage({ type: 'od-render', html, print }, '*'), { once: true });
  frame.src = 'sandbox.html';
  body.append(frame);
  showModal(false);
}

function showEmbedHelp(filename) {
  const body = $('modalBody');
  body.textContent = '';
  const h = el('h2');
  h.textContent = 'Your interactive demo is ready';
  const intro = el('p');
  intro.textContent = `${filename} is in your Downloads folder. It’s a single file: open it in any browser, attach it to an email, or put it on your website.`;
  const ol = el('ol');
  const li1 = el('li');
  li1.textContent = 'Upload the file next to the page where the demo should appear (or to GitHub Pages, Netlify Drop, any static host).';
  const li2 = el('li');
  li2.textContent = 'Paste this snippet into that page:';
  ol.append(li1, li2);
  const pre = el('pre');
  pre.textContent = embedSnippet(filename);
  const copy = el('button', 'btn primary');
  copy.textContent = 'Copy snippet';
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(pre.textContent);
    toast('Snippet copied.');
  });
  body.append(h, intro, ol, pre, copy);
  showModal(true);
}

async function withBusy(fn) {
  const b = $('exportBtn');
  const label = b.textContent;
  b.disabled = true;
  $('preview').disabled = true;
  b.textContent = 'Exporting…';
  try {
    return await fn();
  } finally {
    b.disabled = false;
    $('preview').disabled = false;
    b.textContent = label;
  }
}

async function doExport(kind) {
  await flushSaves();
  const opts = effOpts();
  const name = slug(guide.title);
  try {
    await withBusy(async () => {
      if (kind === 'demo') {
        const html = await buildDemoHTML(guide, steps, opts);
        download(new Blob([html], { type: 'text/html' }), `${name}-demo.html`);
        showEmbedHelp(`${name}-demo.html`);
      } else if (kind === 'guide') {
        const html = await buildGuideHTML(guide, steps, opts);
        download(new Blob([html], { type: 'text/html' }), `${name}-guide.html`);
        toast('Guide downloaded.');
      } else if (kind === 'pdf') {
        const html = await buildGuideHTML(guide, steps, opts);
        openSandbox(html, { print: true, title: 'Save as PDF' });
      } else if (kind === 'md') {
        download(await buildMarkdownZip(guide, steps, opts), `${name}-markdown.zip`);
        toast('Markdown downloaded.');
      } else if (kind === 'copy') {
        const { html, text } = await buildClipboardHTML(guide, steps, opts);
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([text], { type: 'text/plain' }),
          }),
        ]);
        toast('Copied. Paste it into your document.');
      }
    });
  } catch (err) {
    console.error(err);
    toast(`Export failed: ${(err && err.message) || err}`, 4500);
    return;
  }
  maybeAskForRating();
}

// ---------- Rating request (once, after the third export) ----------
async function maybeAskForRating() {
  try {
    if (!(await noteExport())) return;
    await markAsked();
    showRatePrompt();
  } catch (err) {
    console.warn('rating prompt', err);
  }
}

function showRatePrompt() {
  document.querySelector('.rate')?.remove();
  const box = el('div', 'rate');
  box.setAttribute('role', 'status');
  const text = el('p');
  text.textContent = 'Enjoying OwnDemo? A quick rating on the Chrome Web Store helps other people find it.';
  const rate = el('a', 'btn primary small');
  rate.textContent = 'Rate OwnDemo';
  rate.href = reviewUrl();
  rate.target = '_blank';
  rate.rel = 'noopener';
  const no = el('button', 'btn ghost small');
  no.textContent = 'No thanks';
  const close = () => box.remove();
  rate.addEventListener('click', () => setTimeout(close, 0));
  no.addEventListener('click', close);
  const row = el('div', 'row');
  row.append(rate, no);
  box.append(text, row);
  document.body.append(box);
}

// ---------- Wiring ----------
function wire() {
  $('title').addEventListener('input', () => {
    guide.title = $('title').value;
    document.title = `${guide.title || 'Untitled demo'} — OwnDemo`;
    saveLater('guide', saveGuide);
  });
  $('stepTitle').addEventListener('input', () => {
    const s = cur();
    s.title = $('stepTitle').value;
    saveCurrentLater(s);
    const t = $('steps').children[sel] && $('steps').children[sel].querySelector('.t');
    if (t) t.lastChild.textContent = s.title;
  });
  $('stepDesc').addEventListener('input', () => {
    const s = cur();
    s.description = $('stepDesc').value;
    saveCurrentLater(s);
  });
  $('noHotspot').addEventListener('change', () => {
    const s = cur();
    if ($('noHotspot').checked) s.hideHotspot = true;
    else {
      if (!s.hotspot) s.hotspot = { x: 0.5, y: 0.5 };
      s.hideHotspot = false;
    }
    saveCurrentLater(s);
    renderOverlay();
  });
  $('reviewOk').addEventListener('click', () => {
    const s = cur();
    s.needsReview = false;
    saveCurrentLater(s);
    renderSteps();
    renderStage();
  });
  $('toolBlur').addEventListener('click', () => setTool('blur'));
  $('toolHotspot').addEventListener('click', () => setTool('hotspot'));
  $('up').addEventListener('click', () => moveStep(sel, sel - 1));
  $('down').addEventListener('click', () => moveStep(sel, sel + 1));
  $('del').addEventListener('click', deleteStep);

  $('autoRedact').addEventListener('change', () => {
    guide.settings.autoRedact = $('autoRedact').checked;
    saveLater('guide', saveGuide);
    renderOverlay();
  });
  $('accent').addEventListener('input', () => {
    guide.settings.accent = $('accent').value;
    saveLater('guide', saveGuide);
  });
  $('ctaLabel').addEventListener('input', () => {
    guide.settings.ctaLabel = $('ctaLabel').value;
    saveLater('guide', saveGuide);
  });
  $('ctaUrl').addEventListener('input', () => {
    guide.settings.ctaUrl = $('ctaUrl').value.trim();
    saveLater('guide', saveGuide);
  });
  document.querySelector('.side').addEventListener('click', (e) => {
    if (!pro && e.target.closest('.locked')) toast('That’s a Pro feature — pay once, keep it forever.');
  });

  $('preview').addEventListener('click', async () => {
    await flushSaves();
    try {
      const html = await withBusy(() => buildDemoHTML(guide, steps, effOpts()));
      openSandbox(html, { title: 'Preview — exactly what viewers will see' });
    } catch (err) {
      toast(`Preview failed: ${(err && err.message) || err}`, 4500);
    }
  });
  $('exportBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    $('exportMenu').hidden = !$('exportMenu').hidden;
  });
  document.addEventListener('click', () => {
    $('exportMenu').hidden = true;
  });
  $('exportMenu').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-export]');
    if (!b) return;
    e.stopPropagation();
    $('exportMenu').hidden = true;
    doExport(b.dataset.export);
  });
  $('modalClose').addEventListener('click', hideModal);
  $('modal').addEventListener('click', (e) => {
    if (e.target === $('modal')) hideModal();
  });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if (e.key === 'Escape') {
      if (!$('modal').hidden) hideModal();
      else if (tool) setTool(tool);
      return;
    }
    if (typing || !$('modal').hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      select(sel + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      select(sel - 1);
    }
  });
  window.addEventListener('resize', fitStage);
  $('shot').addEventListener('load', fitStage);
}

async function init() {
  [pro, settings] = await Promise.all([isPro(), getSettings()]);
  $('plan').textContent = pro ? 'Pro' : 'Free';
  $('plan').classList.toggle('pro', pro);
  if (!guideId) return renderLibrary();
  guide = await db.getGuide(guideId);
  if (!guide) {
    toast('That demo no longer exists.');
    return renderLibrary();
  }
  if (!guide.settings) guide.settings = {};
  steps = await db.getSteps(guideId);
  $('titlebox').hidden = false;
  $('actions').hidden = false;
  $('editor').hidden = false;
  $('title').value = guide.title || '';
  document.title = `${guide.title || 'Untitled demo'} — OwnDemo`;
  wire();
  renderSide();
  if (steps.length) select(0);
}

// Hooks for automated tests.
window.__od = {
  ready: init(),
  demoHTML: () => buildDemoHTML(guide, steps, effOpts()),
  guideHTML: () => buildGuideHTML(guide, steps, effOpts()),
  markdownZip: () => buildMarkdownZip(guide, steps, effOpts()),
  state: () => ({ guide, steps: steps.map(({ image, ...rest }) => rest), pro }),
  noteExport,
  showRatePrompt,
  embedSnippet,
};
