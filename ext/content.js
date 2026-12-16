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
    '[role="combobox"]', '[role="treeitem"]', '[contenteditable=""]', '[contenteditable="true"]',
    '[contenteditable="plaintext-only"]', '[onclick]',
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
      if (tag === 'input' && ['checkbox', 'radio'].includes((el.type || '').toLowerCase())) {
        const near = nearbyText(el);
        if (near) return near;
      }
      const ph = el.getAttribute('placeholder');
      if (ph && clean(ph)) return clean(ph);
      if (tag === 'input' && ['submit', 'button', 'reset'].includes((el.type || '').toLowerCase()) && el.value) return clean(el.value);
      const nm = el.getAttribute('name');
      if (nm) return clean(nm.replace(/[_-]+/g, ' '));
      return '';
    }
    // What someone wrote in a rich-text editor is content, not the field's name: never use it as a label.
    if (el.isContentEditable) {
      for (const a of ['aria-placeholder', 'data-placeholder', 'placeholder', 'title']) {
        const v = el.getAttribute(a);
        if (v && clean(v)) return clean(v);
      }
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

  // The text right after a checkbox or radio button that has no <label for> (a to-do row, a plain
  // form): "Buy milk", "checkbox 1". Text that looks like personal data is not used.
  function nearbyText(el) {
    let n = el.nextSibling;
    for (let i = 0; n && i < 3; i++, n = n.nextSibling) {
      if (n.nodeType === 1 && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(n.tagName)) return '';
      const t = clean(n.nodeType === 1 ? n.innerText || n.textContent || '' : n.nodeType === 3 ? n.textContent : '', 40);
      if (t) return looksSensitive(t) ? '' : t;
    }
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
    if (type === 'checkbox' || role === 'checkbox' || role === 'switch' || role === 'menuitemcheckbox') {
      // Read before the click lands, so this is the state the click changes.
      const on = tag === 'input' ? el.checked : el.getAttribute('aria-checked') === 'true';
      if (role === 'switch') return `${on ? 'Turn off' : 'Turn on'} ${q || 'the switch'}`;
      return `${on ? 'Uncheck' : 'Check'} ${q || 'the checkbox'}`;
    }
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
    // A click anywhere inside a rich-text editor is a click on the editor.
    if (c.isContentEditable) return editingHost(c);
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

  // The outermost element of a rich-text editor (contenteditable).
  function editingHost(el) {
    let h = el;
    while (h.parentElement && h.parentElement.isContentEditable) h = h.parentElement;
    return h;
  }

  // The field that takes the typing at el: a text input, a textarea or a rich-text editor.
  function entryOf(el) {
    if (!(el instanceof Element)) return null;
    const tag = el.tagName.toLowerCase();
    if (tag === 'textarea') return el;
    if (tag === 'input') return SKIP_INPUT_TYPES.includes((el.type || '').toLowerCase()) ? null : el;
    return el.isContentEditable ? editingHost(el) : null;
  }

  const valueOf = (el) => (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ? el.value || '' : el.textContent || '');

  function inputTitle(el, typed, enter) {
    const tag = el.tagName.toLowerCase();
    const type = (el.type || '').toLowerCase();
    const label = labelFor(el);
    const where = label ? `“${label}”` : tag === 'select' ? 'the dropdown' : 'the field';
    if (tag === 'select') {
      const opt = el.selectedOptions && el.selectedOptions[0];
      return `Select “${clean((opt && opt.text) || el.value, 40)}” in ${where}`;
    }
    const then = enter ? ' and press Enter' : '';
    if (type === 'password') return `Enter your password in ${where}${then}`;
    const v = typed == null ? el.value || '' : typed;
    if (!v.trim() || state.maskTyped || looksSensitive(v)) return `Fill in ${where}${then}`;
    return `Type “${clean(v, 40)}” in ${where}${then}`;
  }

  // Messages are built and sent the moment something happens, so a step describes the page as it
  // was then. The service worker handles them in the order they arrive, even while an earlier
  // step's screenshot is still waiting for Chrome's capture limit.
  function send(msg) {
    try {
      chrome.runtime.sendMessage(msg).catch(() => {});
    } catch {
      // The extension was reloaded or the recording stopped.
    }
  }

  function sendInput(el, typed, sent, enter) {
    const snap = snapshot(el);
    // Some pages replace the field once a message is sent: no hotspot for a field that is gone.
    if (!el.isConnected) snap.rect = null;
    send({ type: 'od-input', titleText: inputTitle(el, typed, enter), sent: !!sent, ...snap });
  }

  // The field the user is typing in. Its step is sent before the next click, when focus moves to
  // another field, or when the tab loses focus, so steps stay in the order the user performed them.
  // `last` is what the user's own typing left in the field, read after the page's handlers ran: if
  // the page empties the field afterwards (a chat box once the message is sent), the step still
  // says what was typed. `dirty` means the user typed since the last step: a page emptying or
  // changing the field by itself is not typing.
  let pending = null;

  function track(el, initial) {
    if (pending && pending.el === el) return;
    flushPending(el);
    pending = { el, initial, last: null, dirty: false, enter: false };
  }

  function onFocusIn(e) {
    if (!state.active) return;
    const el = entryOf(e.target);
    if (el) track(el, valueOf(el));
  }

  function onInput(e) {
    if (!state.active || !e.isTrusted) return;
    const el = entryOf(e.target);
    if (!el) return;
    track(el, null); // focused before the recording started: whatever is there counts as typed
    const p = pending;
    p.dirty = true;
    setTimeout(() => {
      if (pending === p) p.last = valueOf(el);
    }, 0);
  }

  function flushPending(exceptEl, sent) {
    if (!pending || pending.el === exceptEl) return;
    const p = pending;
    if (!p.dirty) return;
    const now = valueOf(p.el);
    const typed = p.last != null && p.last !== now ? p.last : now;
    const enter = p.enter;
    p.dirty = false;
    p.enter = false;
    if (typed === p.initial || (p.initial === null && !typed.trim())) return;
    p.initial = now;
    p.last = null;
    sendInput(p.el, typed, sent, enter);
  }

  // A double-click (or a triple-click to select text) on the same thing is one step.
  const SAME_CLICK_MS = 350;
  let lastDown = null;
  function onPointerDown(e) {
    if (!state.active || !e.isTrusted || e.button !== 0) return;
    const el = pickTarget(e.target);
    if (!el) return;
    // Clicks that only move the caret inside the editor being typed in are not steps.
    if (el.isContentEditable && pending && pending.el === el && document.activeElement === el) return;
    const t = performance.now();
    if (lastDown && lastDown.el === el && t - lastDown.t < SAME_CLICK_MS) return;
    lastDown = { el, t };
    flushPending(el);
    send({ type: 'od-step', titleText: describe(el), point: { x: e.clientX, y: e.clientY }, ...snapshot(el) });
  }

  function onKeyDown(e) {
    if (!state.active || !e.isTrusted || e.key !== 'Enter' || e.isComposing || !pending || entryOf(e.target) !== pending.el) return;
    const p = pending;
    const before = valueOf(p.el);
    if (!before.trim()) return;
    // Enter in a one-line field submits it (a search box, a form). In a textarea or an editor it
    // usually starts a new line, unless the page takes the text and empties the box: a chat box, a
    // to-do list. Then each message is a step of its own.
    const single = p.el.tagName === 'INPUT';
    if (single) p.enter = true; // if the page navigates away first, the pagehide flush says so
    setTimeout(() => {
      if (pending !== p) return;
      const emptied = !valueOf(p.el).trim();
      if (!single && !emptied) return;
      if (emptied) p.last = before;
      p.enter = true;
      flushPending(null, emptied);
    }, 50);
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
    if (entryOf(el) === el) {
      if (pending && pending.el === el) flushPending(null);
      else sendInput(el);
    }
  }

  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('input', onInput, true);
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('change', onChange, true);
  // Leaving the tab (switching tabs, or opening OwnDemo's menu to stop) also ends the typing. The
  // service worker takes a screenshot only while this tab is the one on screen.
  window.addEventListener('blur', () => {
    if (state.active) flushPending(null);
  });
  document.addEventListener('visibilitychange', () => {
    if (state.active && document.visibilityState === 'hidden') flushPending(null);
  });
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
