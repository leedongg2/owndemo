// Builds the exported files: interactive demo (single HTML), step guide (HTML/PDF), Markdown (.zip).
import { CONFIG } from './config.js';
import { makeZip } from './zip.js';

const DEFAULT_ACCENT = '#C93F25';

export const esc = (s) =>
  String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// JSON for an inline <script>: "<" can't close the tag, and everything outside ASCII is escaped too,
// so the script's bytes (and its CSP hash) are the same whatever charset a web host declares.
const safeJson = (v) =>
  JSON.stringify(v).replace(/[<\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

// Text from recorded pages goes into Markdown as plain text: no raw HTML, links, images or formatting.
// Curly braces are escaped too: Docusaurus reads Markdown as MDX by default, where { starts code.
const mdText = (s) => String(s == null ? '' : s).replace(/</g, '&lt;').replace(/([\\`*_[\]{}])/g, '\\$1');
// Descriptions are the user's own words: Markdown formatting is kept, raw HTML is not.
const mdNote = (s) => String(s == null ? '' : s).replace(/</g, '&lt;').replace(/[{}]/g, '\\$&');

// Page address as it appears in exports: scheme, host and path. Query strings and fragments often
// carry tokens (password resets, sign-in codes, session IDs), so they never leave the browser.
export function publicUrl(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'http:' && x.protocol !== 'https:') return '';
    return x.origin + x.pathname;
  } catch {
    return '';
  }
}

async function sha256Base64(text) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  let s = '';
  for (const b of d) s += String.fromCharCode(b);
  return btoa(s);
}

// Exported files run nothing but their own player and load nothing from the network.
const CSP_BASE = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";

export const slug = (s) =>
  (s || 'demo')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .slice(0, 60) || 'demo';

export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export function validAccent(c) {
  return /^#[0-9a-f]{6}$/i.test(c || '') ? c : DEFAULT_ACCENT;
}

export const POPUP_BG = '#111827';

// Pro popup style. Every value is checked here because it ends up in the exported file's CSS and HTML.
export function validPopup(p) {
  const o = p && typeof p === 'object' ? p : {};
  const bg = /^#[0-9a-f]{6}$/i.test(o.bg || '') ? o.bg.toLowerCase() : POPUP_BG;
  const n = Number(o.opacity);
  const opacity = Number.isFinite(n) ? Math.round(Math.min(1, Math.max(0.5, n)) * 100) / 100 : 1;
  const image =
    typeof o.image === 'string' && o.image.length <= 200000 && /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(o.image)
      ? o.image
      : '';
  return { bg, opacity, image, shape: o.shape === 'square' ? 'square' : 'circle' };
}

// Where a Pro user put the popup on one step: its top-left corner, as fractions of the screenshot.
export function validTipPos(t) {
  if (!t || typeof t !== 'object') return null;
  const x = Number(t.x);
  const y = Number(t.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return [+Math.min(1, Math.max(0, x)).toFixed(4), +Math.min(1, Math.max(0, y)).toFixed(4)];
}

// Text color for a popup background: white or near-black, whichever has more contrast (WCAG luminance).
export function popupText(bg) {
  const lin = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
  const lum = (v) => 0.2126 * lin((v >> 16) & 255) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
  const l = lum(parseInt(bg.slice(1), 16));
  const dark = lum(0x111827);
  return 1.05 / (l + 0.05) >= (l + 0.05) / (dark + 0.05) ? '#ffffff' : '#111827';
}

const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

// CSS for a Pro popup style (empty for Free, which keeps the default dark popup).
function popupCss(pop) {
  if (!pop) return '';
  const fg = popupText(pop.bg);
  const glass = pop.opacity < 1 ? ';-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)' : '';
  return `.tip{background:rgba(${rgbOf(pop.bg)},${pop.opacity});color:${fg}${glass}}
.tip .btn:not(.p){background:rgba(${rgbOf(fg)},.14);color:${fg}}
.tip .hd{display:flex;gap:10px;align-items:flex-start}
.tip .av{flex:none;display:block;width:36px;height:36px;border-radius:50%;object-fit:cover}
.tip .av.sq{border-radius:8px;object-fit:contain}
.tip .tx{flex:1;min-width:0}
`;
}

// Which areas get blurred in exports.
export function redactionRects(step, autoRedact) {
  const rects = [...(step.redactions || []), ...(step.passwords || [])];
  if (autoRedact) {
    const off = new Set(step.sensitiveOff || []);
    (step.sensitive || []).forEach((r, i) => {
      if (!off.has(i)) rects.push(r);
    });
  }
  return rects;
}

function pixelate(ctx, canvas, rx, ry, rw, rh) {
  const x = Math.max(0, Math.floor(rx));
  const y = Math.max(0, Math.floor(ry));
  const w = Math.min(canvas.width - x, Math.ceil(rw));
  const h = Math.min(canvas.height - y, Math.ceil(rh));
  if (w < 2 || h < 2) return;
  const block = Math.max(12, Math.round(Math.min(w, h) / 1.5));
  const sw = Math.max(1, Math.round(w / block));
  const sh = Math.max(1, Math.round(h / block));
  const small = new OffscreenCanvas(sw, sh);
  const sctx = small.getContext('2d');
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(canvas, x, y, w, h, 0, 0, sw, sh);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, sw, sh, x, y, w, h);
  ctx.restore();
}

function drawTarget(ctx, rect, W, H, accent) {
  const x = rect.x * W;
  const y = rect.y * H;
  const w = rect.w * W;
  const h = rect.h * H;
  if (w < 4 || h < 4 || w * h > W * H * 0.2) return; // skip huge containers
  const pad = 4;
  const lw = Math.max(3, Math.round(Math.max(W, H) / 400));
  ctx.save();
  ctx.lineWidth = lw;
  ctx.strokeStyle = accent;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - pad, y - pad, w + pad * 2, h + pad * 2, 8);
  else ctx.rect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  ctx.stroke();
  ctx.restore();
}

function drawMarker(ctx, cx, cy, maxDim, accent) {
  const r = Math.max(20, Math.round(maxDim * 0.021));
  ctx.save();
  ctx.lineWidth = Math.max(4, Math.round(r / 3.6));
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent + '33';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.fillStyle = accent;
  ctx.arc(cx, cy, Math.max(3, r / 4), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export async function renderStepImage(step, { autoRedact = false, drawHotspot = false, accent = DEFAULT_ACCENT } = {}) {
  const bmp = await createImageBitmap(step.image);
  const W = bmp.width;
  const H = bmp.height;
  const canvas = new OffscreenCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  for (const r of redactionRects(step, autoRedact)) pixelate(ctx, canvas, r.x * W, r.y * H, r.w * W, r.h * H);
  if (drawHotspot && step.hotspot && !step.hideHotspot) {
    const t = step.target;
    const hp = step.hotspot;
    const m = 0.02;
    const onTarget = t && hp.x >= t.x - m && hp.x <= t.x + t.w + m && hp.y >= t.y - m && hp.y <= t.y + t.h + m;
    if (onTarget) drawTarget(ctx, t, W, H, validAccent(accent));
    drawMarker(ctx, step.hotspot.x * W, step.hotspot.y * H, Math.max(W, H), validAccent(accent));
  }
  const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.9 });
  return { blob, w: W, h: H };
}

// opts: { pro, autoRedact, accent, ctaLabel, ctaUrl, popup }
function effective(opts) {
  return {
    pro: !!opts.pro,
    autoRedact: !!(opts.pro && opts.autoRedact),
    accent: opts.pro ? validAccent(opts.accent) : DEFAULT_ACCENT,
    cta: opts.pro && opts.ctaLabel && /^https?:\/\//i.test(opts.ctaUrl || '') ? { label: opts.ctaLabel.slice(0, 40), url: opts.ctaUrl } : null,
    badge: !opts.pro,
    popup: opts.pro ? validPopup(opts.popup) : null,
  };
}

async function prepare(steps, e, drawHotspot) {
  const items = [];
  for (const s of steps) {
    const img = await renderStepImage(s, { autoRedact: e.autoRedact, drawHotspot, accent: e.accent });
    items.push({
      step: s,
      blob: img.blob,
      src: await blobToDataURL(img.blob),
      w: img.w,
      h: img.h,
    });
  }
  return items;
}

const badgeHref = (where) => `${CONFIG.SITE_URL}/?ref=${where}`;

export async function buildDemoHTML(guide, steps, opts) {
  const e = effective(opts);
  const items = await prepare(steps, e, false);
  const data = {
    steps: items.map(({ step, src, w, h }) => {
      const o = {
        src,
        w,
        h,
        x: step.hotspot && !step.hideHotspot ? +step.hotspot.x.toFixed(4) : null,
        y: step.hotspot && !step.hideHotspot ? +step.hotspot.y.toFixed(4) : null,
        t: step.title || '',
        d: step.description || '',
        u: publicUrl(step.url),
      };
      const p = e.pro ? validTipPos(step.tip) : null;
      if (p) o.p = p;
      return o;
    }),
  };
  const pop = e.popup;
  const head =
    pop && pop.image
      ? `<div class="hd"><img class="av${pop.shape === 'square' ? ' sq' : ''}" src="${esc(pop.image)}" alt=""><div class="tx"><div class="t" id="tt"></div><div class="d" id="td"></div></div></div>`
      : '<div class="t" id="tt"></div><div class="d" id="td"></div>';
  const badge = e.badge
    ? `<a class="badge" href="${esc(badgeHref('demo'))}" target="_blank" rel="noopener">Made with OwnDemo</a>`
    : '';
  const cta = e.cta ? `<a class="btn p" id="cta" href="${esc(e.cta.url)}" target="_blank" rel="noopener" style="display:none">${esc(e.cta.label)}</a>` : '';
  const js = demoScript(data);
  const csp = `${CSP_BASE}; script-src 'sha256-${await sha256Base64(js)}'`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="OwnDemo ${esc(CONFIG.VERSION)}">
<title>${esc(guide.title || 'Interactive demo')}</title>
<style>
:root{--a:${e.accent}}
*{box-sizing:border-box}
html,body{margin:0;background:transparent;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#111827}
body{padding:12px}
.od{position:relative;max-width:1280px;margin:0 auto;outline:none;-webkit-user-select:none;user-select:none}
.frame{position:relative;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 12px 32px rgba(17,24,39,.16),0 0 0 1px rgba(17,24,39,.08)}
.top{height:32px;background:#f3f4f6;display:flex;align-items:center;gap:6px;padding:0 12px;border-bottom:1px solid #e5e7eb}
.top i{width:10px;height:10px;border-radius:50%;background:#d1d5db;display:block;flex:none}
.top span{margin-left:10px;font-size:12px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stage{position:relative;line-height:0;background:#f9fafb}
.stage img{width:100%;height:auto;display:block}
.hs{position:absolute;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;border:0;padding:0;background:transparent;cursor:pointer;z-index:2}
.hs::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--a);opacity:.5;animation:od-pulse 1.6s ease-out infinite}
.hs::after{content:"";position:absolute;inset:12px;border-radius:50%;background:var(--a);box-shadow:0 0 0 3px #fff,0 2px 8px rgba(0,0,0,.3)}
.hs:focus-visible{outline:3px solid #fff;outline-offset:2px}
@keyframes od-pulse{0%{transform:scale(.6);opacity:.6}100%{transform:scale(2);opacity:0}}
.tip{position:absolute;z-index:3;width:min(320px,calc(100% - 16px));background:#111827;color:#fff;border-radius:12px;padding:13px 15px;line-height:1.4;box-shadow:0 14px 32px rgba(0,0,0,.3)}
.tip .t{font-weight:650;font-size:14.5px}
.tip .d{font-size:13px;opacity:.86;margin-top:5px;white-space:pre-wrap}
.tip .n{display:flex;align-items:center;justify-content:space-between;margin-top:11px;gap:8px}
.tip .c{font-size:12px;opacity:.65}
.tip .r{display:flex;gap:6px}
.btn{font:inherit;font-size:13px;line-height:1.2;border:0;border-radius:8px;padding:7px 12px;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;text-decoration:none;display:inline-block}
.btn.p{background:var(--a)}
.btn:hover{filter:brightness(1.12)}
.tip.center{left:50%!important;top:50%!important;transform:translate(-50%,-50%)}
.compact .tip:not(.center){left:8px!important;right:8px;top:auto!important;bottom:8px;width:auto}
.foot{display:flex;align-items:center;gap:12px;margin-top:10px}
.bar{flex:1;height:3px;background:#e5e7eb;border-radius:2px;overflow:hidden}
.bar div{height:100%;width:0;background:var(--a);transition:width .25s}
.badge{font-size:11.5px;line-height:1;color:#6b7280;text-decoration:none;white-space:nowrap}
.badge:hover{color:var(--a)}
${popupCss(pop)}</style>
</head>
<body>
<div class="od" id="od" tabindex="0" aria-label="Interactive demo">
<div class="frame">
<div class="top"><i></i><i></i><i></i><span id="url"></span></div>
<div class="stage" id="stage">
<img id="img" alt="">
<button class="hs" id="hs" aria-label="Next step"></button>
<div class="tip" id="tip" role="dialog" aria-live="polite">
${head}
<div class="n"><button class="btn" id="back">Back</button><span class="c" id="cnt"></span><span class="r">${cta}<button class="btn p" id="next">Next</button></span></div>
</div>
</div>
</div>
<div class="foot"><div class="bar"><div id="prog"></div></div>${badge}</div>
</div>
<script>${js}</script>
</body>
</html>`;
}

// The demo player. Its exact text is hashed into the file's Content-Security-Policy, so it must be
// inserted unchanged; safeJson keeps it ASCII-only.
function demoScript(data) {
  return `
(function(){
var S=${safeJson(data)};
var i=0,$=function(id){return document.getElementById(id)};
var od=$("od"),img=$("img"),hs=$("hs"),tip=$("tip"),tt=$("tt"),td=$("td"),cnt=$("cnt"),back=$("back"),next=$("next"),prog=$("prog"),url=$("url"),stage=$("stage"),cta=$("cta");
S.steps.forEach(function(s){var p=new Image();p.src=s.src});
function host(u){try{var x=new URL(u);return x.host+(x.pathname==="/"?"":x.pathname)}catch(e){return u||""}}
function place(){
var s=S.steps[i],W=stage.clientWidth,H=stage.clientHeight,c=W<540,tw,th;
od.classList.toggle("compact",c);
if(s.x==null)hs.style.display="none";else{hs.style.display="";hs.style.left=(s.x*100)+"%";hs.style.top=(s.y*100)+"%"}
if(s.p&&!c){tip.classList.remove("center");tw=tip.offsetWidth;th=tip.offsetHeight;
tip.style.left=Math.min(Math.max(8,s.p[0]*W),Math.max(8,W-tw-8))+"px";tip.style.top=Math.min(Math.max(8,s.p[1]*H),Math.max(8,H-th-8))+"px";report();return}
if(s.x==null){tip.classList.add("center");tip.style.left="";tip.style.top="";report();return}
tip.classList.remove("center");
if(c){tip.style.left="";tip.style.top="";report();return}
tw=tip.offsetWidth;th=tip.offsetHeight;var px=s.x*W,py=s.y*H,g=28;
var left=px+g,top=py-th/2;
if(left+tw>W-8)left=px-g-tw;
if(left<8){left=Math.min(Math.max(8,px-tw/2),W-tw-8);top=py+g;if(top+th>H-8)top=py-g-th}
top=Math.min(Math.max(8,top),Math.max(8,H-th-8));
tip.style.left=left+"px";tip.style.top=top+"px";
report();
}
function report(){try{if(parent!==window)parent.postMessage({type:"owndemo:height",h:document.documentElement.scrollHeight},"*")}catch(e){}}
function show(n){
i=Math.max(0,Math.min(S.steps.length-1,n));
var s=S.steps[i],last=i===S.steps.length-1;
img.onload=place;img.src=s.src;img.width=s.w;img.height=s.h;
tt.textContent=s.t;td.textContent=s.d||"";td.style.display=s.d?"":"none";
cnt.textContent=(i+1)+" / "+S.steps.length;
back.style.visibility=i===0?"hidden":"visible";
next.textContent=(i===0&&s.x==null&&!last)?"Start":last?"Replay":"Next";
if(cta)cta.style.display=last?"":"none";
url.textContent=host(s.u);
prog.style.width=((i+1)/S.steps.length*100)+"%";
if(img.complete)place();
}
function go(d){if(d>0&&i===S.steps.length-1)show(0);else show(i+d)}
hs.onclick=function(e){e.stopPropagation();go(1)};
next.onclick=function(e){e.stopPropagation();go(1)};
back.onclick=function(e){e.stopPropagation();go(-1)};
img.onclick=function(){if(hs.animate)hs.animate([{transform:"scale(1)"},{transform:"scale(1.4)"},{transform:"scale(1)"}],{duration:450})};
od.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();go(1)}else if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}});
if(window.ResizeObserver)new ResizeObserver(place).observe(stage);else window.addEventListener("resize",place);
show(0);
})();
`;
}

export async function buildGuideHTML(guide, steps, opts) {
  const e = effective(opts);
  const items = await prepare(steps, e, true);
  const rows = items
    .map(({ step, src, w, h }, idx) => {
      const url = publicUrl(step.url);
      return `<section class="step">
<div class="h"><div class="num">${idx + 1}</div><div><div class="t">${esc(step.title)}</div>${step.description ? `<div class="d">${esc(step.description)}</div>` : ''}${url ? `<div class="u">${esc(url)}</div>` : ''}</div></div>
<img src="${src}" width="${w}" height="${h}" alt="Step ${idx + 1}: ${esc(step.title)}">
</section>`;
    })
    .join('\n');
  const foot = e.badge ? `<div class="foot">Made with <a href="${esc(badgeHref('guide'))}">OwnDemo</a></div>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP_BASE}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="OwnDemo ${esc(CONFIG.VERSION)}">
<title>${esc(guide.title || 'Step-by-step guide')}</title>
<style>
:root{--a:${e.accent}}
body{margin:0;background:#f9fafb;color:#111827;font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
.wrap{max-width:880px;margin:0 auto;padding:40px 22px 60px}
h1{font-size:28px;line-height:1.25;margin:0 0 6px}
.meta{color:#6b7280;font-size:14px;margin-bottom:26px}
.step{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 18px 20px;margin:0 0 18px;break-inside:avoid;page-break-inside:avoid}
.h{display:flex;gap:12px;align-items:flex-start}
.num{flex:none;width:28px;height:28px;border-radius:50%;background:var(--a);color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}
.t{font-weight:650;font-size:17px;line-height:1.4}
.d{color:#374151;margin-top:4px;white-space:pre-wrap}
.u{color:#6b7280;font-size:12px;margin-top:4px;word-break:break-all}
.step img{display:block;width:100%;height:auto;margin-top:14px;border-radius:8px;border:1px solid #e5e7eb}
.foot{color:#9ca3af;font-size:12px;text-align:center;margin-top:30px}
.foot a{color:inherit}
@media print{body{background:#fff}.wrap{padding:0;max-width:none}.step{border:0;padding:0 0 14px}}
</style>
</head>
<body>
<div class="wrap">
<h1>${esc(guide.title || 'Step-by-step guide')}</h1>
<div class="meta">${items.length} steps</div>
${rows}
${foot}
</div>
</body>
</html>`;
}

export async function buildMarkdownZip(guide, steps, opts) {
  const e = effective(opts);
  const items = await prepare(steps, e, true);
  const lines = [`# ${mdText(guide.title || 'Step-by-step guide')}`, '', `${items.length} steps`, ''];
  const files = [];
  items.forEach(({ step, blob }, idx) => {
    const n = String(idx + 1).padStart(2, '0');
    const name = `images/step-${n}.webp`;
    lines.push(`## ${idx + 1}. ${mdText(step.title)}`, '');
    if (step.description) lines.push(mdNote(step.description), '');
    lines.push(`![Step ${idx + 1}](${name})`, '');
    files.push({ name, data: blob });
  });
  if (e.badge) lines.push('---', '', `Made with [OwnDemo](${badgeHref('markdown')})`, '');
  files.unshift({ name: 'README.md', data: lines.join('\n') });
  return makeZip(files);
}

export async function buildClipboardHTML(guide, steps, opts) {
  const e = effective(opts);
  const items = await prepare(steps, e, true);
  const body = items
    .map(({ step, src }, idx) =>
      `<h3>${idx + 1}. ${esc(step.title)}</h3>${step.description ? `<p>${esc(step.description)}</p>` : ''}<p><img src="${src}" alt="Step ${idx + 1}" style="max-width:100%;border:1px solid #e5e7eb;border-radius:6px"></p>`
    )
    .join('');
  const html = `<h2>${esc(guide.title || 'Step-by-step guide')}</h2>${body}`;
  const text = [guide.title || 'Step-by-step guide', '', ...items.map(({ step }, idx) => `${idx + 1}. ${step.title}${step.description ? '\n   ' + step.description : ''}`)].join('\n');
  return { html, text };
}

// The iframe is sandboxed: the demo runs in its own opaque origin, so it can't touch the host page's
// cookies or storage, and its links still open normally in a new tab.
export function embedSnippet(filename) {
  return `<iframe src="${esc(filename)}" title="Interactive demo" loading="lazy" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" data-owndemo style="width:100%;height:640px;border:0"></iframe>
<script>addEventListener("message",function(e){var d=e.data,h=d&&d.type==="owndemo:height"&&+d.h;if(h>0&&h<20000)document.querySelectorAll("iframe[data-owndemo]").forEach(function(f){if(f.contentWindow===e.source)f.style.height=h+"px"})});</script>`;
}
