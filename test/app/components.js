// Small web components in the style of common libraries: the real button, input or select sits
// inside a shadow root, and labels come from slotted text or from an attribute on the outer element.
const CSS = `<style>
:host { display: block; margin: 12px 0; }
label, .l { display: block; font-weight: 600; margin-bottom: 4px; }
input[type=text], input[type=password], select { font: inherit; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; width: 320px; background: #fff; }
button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; }
.card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px; background: #fff; }
</style>`;
const INLINE = '<style>:host { display: inline-block; margin: 0; }</style>';

function define(name, render, mode = 'open') {
  customElements.define(name, class extends HTMLElement {
    connectedCallback() {
      if (this._root) return;
      this._root = this.attachShadow({ mode });
      this._root.innerHTML = CSS + render(this);
    }
  });
}

define('od-button', () => `${INLINE}<button part="base"><slot></slot></button>`);
define('od-icon-button', (h) => `${INLINE}<button aria-label="${h.getAttribute('label')}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4h10M6 4V2h4v2M5 4l1 10h4l1-10" stroke="currentColor" fill="none"/></svg></button>`);
define('od-closed-button', () => `${INLINE}<button><slot></slot></button>`, 'closed');
define('od-text-field', (h) => `<label for="f">${h.getAttribute('label')}</label><input id="f" type="${h.getAttribute('type') || 'text'}">`);
// The name is only on the outer element: the inner input has no label of its own.
define('od-plain-input', (h) => `<div class="l">${h.getAttribute('label')}</div><input type="text">`);
define('od-select', (h) => `<label for="s">${h.getAttribute('label')}</label><select id="s"><option>Europe</option><option>Asia</option><option>Americas</option></select>`);
define('od-checkbox', () => `<label><input type="checkbox"> <span><slot></slot></span></label>`);
define('od-card', () => `<div class="card">Owner: maria.lopez@example.com</div>`);
define('od-toolbar', () => `<div style="display:flex;gap:8px;align-items:center"><strong>Draft</strong><od-button id="publish">Publish</od-button></div>`);
