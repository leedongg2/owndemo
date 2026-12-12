// Injected into the recorded tab only while a recording is running.
(() => {
  if (window.__owndemo) {
    window.__owndemo.active = true;
    return;
  }
  // Typed text stays hidden until the service worker says the user allows it (stored data is not
  // readable from content scripts).
  const state = { active: true, maskTyped: true };
  window.__owndemo = state;

  chrome.runtime.sendMessage({ type: 'od-hello' }).then((r) => {
    state.maskTyped = !(r && r.maskTyped === false);
  }).catch(() => {});

  const CLICKABLE = [
    'button', 'a[href]', 'input', 'select', 'textarea', 'summary', 'label',
    '[role="button"]', '[role="link"]', '[role="tab"]', '[role="menuitem"]', '[role="menuitemcheckbox"]',
    '[role="menuitemradio"]', '[role="option"]', '[role="checkbox"]', '[role="radio"]', '[role="switch"]',
    '[role="combobox"]', '[role="treeitem"]', '[contenteditable=""]', '[contenteditable="true"]', '[onclick]',
  ].join(',');

  const clean = (s, n = 60) => {
    s = (s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
  };

  // Text of a <label>, without the text of controls nested inside it (e.g. a select's options).
  function labelText(label) {
    const copy = label.cloneNode(true);
    copy.querySelectorAll('input, select, textarea, button, option').forEach((n) => n.remove());
    return clean(copy.textContent || '');
  }

  function labelFor(el) {
    const aria = el.getAttribute('aria-label');
    if (aria && clean(aria)) return clean(aria);
    const lb = el.getAttribute('aria-labelledby');
    if (lb) {
      const t = lb.split(/\s+/).map((id) => (document.getElementById(id) || {}).innerText || '').join(' ');
      if (clean(t)) return clean(t);
    }
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      if (el.labels && el.labels[0] && labelText(el.labels[0])) return labelText(el.labels[0]);
      const ph = el.getAttribute('placeholder');
      if (ph && clean(ph)) return clean(ph);
      if (tag === 'input' && ['submit', 'button', 'reset'].includes((el.type || '').toLowerCase()) && el.value) return clean(el.value);
      const nm = el.getAttribute('name');
      if (nm) return clean(nm.replace(/[_-]+/g, ' '));
      return '';
    }
    const txt = clean(el.innerText || el.textContent || '');
    if (txt) return txt;
    const title = el.getAttribute('title');
    if (title && clean(title)) return clean(title);
    const img = el.querySelector && el.querySelector('img[alt]');
    if (img && clean(img.alt)) return clean(img.alt);
    if (el.alt && clean(el.alt)) return clean(el.alt);
    const svgTitle = el.querySelector && el.querySelector('svg title');
    if (svgTitle && clean(svgTitle.textContent)) return clean(svgTitle.textContent);
    return '';
  }

  const TEXT_TYPES = ['text', 'email', 'search', 'url', 'tel', 'number', 'password', ''];

  function describe(el) {
    const tag = el.tagName.toLowerCase();
    const role = (el.getAttribute('role') || '').toLowerCase();
    const type = (el.getAttribute('type') || '').toLowerCase();
    const label = labelFor(el);
    const q = label ? `“${label}”` : '';
    if ((tag === 'input' && TEXT_TYPES.includes(type)) || tag === 'textarea' || el.isContentEditable) {
      return label ? `Click the ${q} field` : 'Click the text field';
    }
    if (tag === 'select' || role === 'combobox') return label ? `Open the ${q} dropdown` : 'Open the dropdown';
    if (type === 'checkbox' || role === 'checkbox' || role === 'switch') return label ? `Toggle ${q}` : 'Toggle the checkbox';
    if (type === 'radio' || role === 'radio' || role === 'option') return label ? `Select ${q}` : 'Select the option';
    if (role === 'tab') return label ? `Open the ${q} tab` : 'Open the tab';
    if (tag === 'a') return label ? `Click ${q}` : 'Click the link';
    return label ? `Click ${q}` : 'Click here';
  }

  const sigOf = (el) => [el.tagName, el.id || '', el.getAttribute('name') || '', labelFor(el)].join('|');

  function pickTarget(el) {
    if (!(el instanceof Element)) return null;
    const c = el.closest(CLICKABLE) || el;
    if (c.tagName === 'LABEL' && c.control) return c.control;
    return c;
  }

  // ---- Sensitive data detection (used for blurring) ----
  const PATTERNS = [
    ['email', /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi],
    ['secret', /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)[-_A-Za-z0-9]{12,}|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bxox[abpr]-[A-Za-z0-9-]{10,}\b|\bAIza[0-9A-Za-z_-]{35}\b|\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g],
    ['card', /\b(?:\d[ -]?){13,19}\b/g],
    ['phone', /(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)[ .-]?)?\d{2,4}[ .-]\d{3,4}[ .-]\d{4}\b/g],
  ];

  function luhn(digits) {
    let sum = 0;
    let alt = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = digits.charCodeAt(i) - 48;
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return digits.length >= 13 && sum % 10 === 0;
  }

  function matchOk(type, text) {
    if (type === 'card') return luhn(text.replace(/\D/g, ''));
    if (type === 'phone') return text.replace(/\D/g, '').length >= 9;
    return true;
  }

  const onScreen = (r, vw, vh) => r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;

  function scanSensitive(vw, vh) {
    const out = [];
    if (!document.body) return out;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || n.nodeValue.trim().length < 6) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p || p.closest('script,style,noscript,template')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let n;
    let visited = 0;
    while ((n = walker.nextNode()) && visited < 5000 && out.length < 300) {
      visited++;
      const text = n.nodeValue;
      const taken = [];
      for (const [type, re] of PATTERNS) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) {
          const s = m.index;
          const e = s + m[0].length;
          if (taken.some(([a, b]) => s < b && e > a)) continue;
          if (!matchOk(type, m[0])) continue;
          taken.push([s, e]);
          const range = document.createRange();
          range.setStart(n, s);
          range.setEnd(n, e);
          for (const r of range.getClientRects()) {
            if (!onScreen(r, vw, vh)) continue;
            out.push({ x: r.left - 2, y: r.top - 2, w: r.width + 4, h: r.height + 4, type });
          }
        }
      }
    }
    for (const inp of document.querySelectorAll('input, textarea')) {
      const t = (inp.type || '').toLowerCase();
      if (t === 'password' || t === 'hidden') continue;
      const v = inp.value || '';
      if (!v) continue;
      for (const [type, re] of PATTERNS) {
        re.lastIndex = 0;
        const m = re.exec(v);
        if (m && matchOk(type, m[0])) {
          const r = inp.getBoundingClientRect();
          if (onScreen(r, vw, vh)) out.push({ x: r.left, y: r.top, w: r.width, h: r.height, type });
          break;
        }
      }
    }
    return out;
  }

  function passwordRects(vw, vh) {
    const out = [];
    for (const i of document.querySelectorAll('input[type="password"]')) {
      const r = i.getBoundingClientRect();
      if (onScreen(r, vw, vh)) out.push({ x: r.left, y: r.top, w: r.width, h: r.height });
    }
    return out;
  }

  function looksSensitive(v) {
    for (const [type, re] of PATTERNS) {
      re.lastIndex = 0;
      const m = re.exec(v);
      if (m && matchOk(type, m[0])) return true;
    }
    return false;
  }

  function safe(fn, fallback) {
    try {
      return fn();
    } catch {
      return fallback;
    }
  }

  function snapshot(el) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const r = el.getBoundingClientRect();
    return {
      rect: { x: r.left, y: r.top, w: r.width, h: r.height },
      viewport: { w: vw, h: vh, dpr: window.devicePixelRatio || 1 },
      sensitive: safe(() => scanSensitive(vw, vh), []),
      passwords: safe(() => passwordRects(vw, vh), []),
      url: location.href,
      pageTitle: document.title,
      sig: sigOf(el),
    };
  }

  const SKIP_INPUT_TYPES = ['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color', 'hidden', 'image'];

  function isTextEntry(el) {
    if (!(el instanceof Element)) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'textarea') return true;
    if (tag !== 'input') return false;
    return !SKIP_INPUT_TYPES.includes((el.type || '').toLowerCase());
  }

  function inputTitle(el) {
    const tag = el.tagName.toLowerCase();
    const type = (el.type || '').toLowerCase();
    const label = labelFor(el);
    const where = label ? `“${label}”` : tag === 'select' ? 'the dropdown' : 'the field';
    if (tag === 'select') {
      const opt = el.selectedOptions && el.selectedOptions[0];
      return `Select “${clean((opt && opt.text) || el.value, 40)}” in ${where}`;
    }
    if (type === 'password') return `Enter your password in ${where}`;
    const v = el.value || '';
    if (!v.trim() || state.maskTyped || looksSensitive(v)) return `Fill in ${where}`;
    return `Type “${clean(v, 40)}” in ${where}`;
  }

  function sendInput(el) {
    const snap = snapshot(el);
    return chrome.runtime.sendMessage({ type: 'od-input', titleText: inputTitle(el), ...snap }).catch(() => {});
  }

  // The text field the user is typing in. Its step is sent before the next click,
  // so steps stay in the order the user performed them.
  let pending = null;

  function onFocusIn(e) {
    if (!state.active) return;
    const el = e.target;
    if (isTextEntry(el)) {
      if (!pending || pending.el !== el) pending = { el, initial: el.value };
    }
  }

  async function flushPending(exceptEl) {
    if (!pending || pending.el === exceptEl) return;
    const p = pending;
    if (!p.el.isConnected || p.el.value === p.initial) return;
    p.initial = p.el.value;
    await sendInput(p.el);
  }

  let busy = false;
  async function onPointerDown(e) {
    if (!state.active || !e.isTrusted || e.button !== 0 || busy) return;
    const el = pickTarget(e.target);
    if (!el) return;
    busy = true;
    try {
      await flushPending(el);
      const snap = snapshot(el);
      await chrome.runtime.sendMessage({
        type: 'od-step',
        titleText: describe(el),
        point: { x: e.clientX, y: e.clientY },
        ...snap,
      });
    } catch {
      // The extension was reloaded or the recording stopped.
    } finally {
      setTimeout(() => {
        busy = false;
      }, 120);
    }
  }

  function onKeyDown(e) {
    if (!state.active || !e.isTrusted) return;
    if (e.key === 'Enter' && pending && e.target === pending.el && pending.el.tagName !== 'TEXTAREA') {
      flushPending(null);
    }
  }

  function onChange(e) {
    if (!state.active || !e.isTrusted) return;
    const el = e.target;
    if (!(el instanceof Element)) return;
    const tag = el.tagName.toLowerCase();
    if (tag === 'select') {
      sendInput(el);
      return;
    }
    if (isTextEntry(el)) {
      if (pending && pending.el === el) flushPending(null);
      else sendInput(el);
    }
  }

  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('change', onChange, true);
  window.addEventListener('pagehide', () => {
    if (state.active) flushPending(null);
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg) return;
    if (msg.type === 'od-stop') state.active = false;
    if (msg.type === 'od-scan') {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      sendResponse({
        viewport: { w: vw, h: vh, dpr: window.devicePixelRatio || 1 },
        sensitive: safe(() => scanSensitive(vw, vh), []),
        passwords: safe(() => passwordRects(vw, vh), []),
        url: location.href,
        pageTitle: document.title,
      });
    }
  });
})();
