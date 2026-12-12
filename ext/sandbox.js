// Sandboxed page: renders an exported demo or guide exactly as viewers will see it.
window.addEventListener('message', (e) => {
  const d = e.data;
  if (!d || d.type !== 'od-render' || typeof d.html !== 'string') return;
  const print = !!d.print;
  document.open();
  document.write(d.html);
  document.close();
  if (print) setTimeout(() => window.print(), 500);
});
