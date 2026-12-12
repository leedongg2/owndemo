// Sandboxed page: renders an exported demo or guide exactly as viewers will see it.
// It runs in its own opaque origin without extension APIs, accepts one render request,
// and only from the OwnDemo page that embeds it.
let rendered = false;
window.addEventListener('message', (e) => {
  if (rendered || e.source !== window.parent || !String(e.origin).startsWith('chrome-extension://')) return;
  const d = e.data;
  if (!d || d.type !== 'od-render' || typeof d.html !== 'string') return;
  rendered = true;
  const print = !!d.print;
  document.open();
  document.write(d.html);
  document.close();
  if (print) setTimeout(() => window.print(), 500);
});
