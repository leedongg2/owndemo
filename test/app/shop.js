// Sample shop for the bug-report guide. The bug is there on purpose: changing the quantity updates the
// line, but not the order total.
const el = (id) => document.getElementById(id);
if (el('add')) el('add').addEventListener('click', () => { el('added').textContent = 'Added to your cart.'; });
if (el('more')) {
  let n = 1;
  const show = () => { el('qty').textContent = n; el('line').textContent = '$' + (40 * n).toFixed(2); };
  el('more').addEventListener('click', () => { n += 1; show(); });
  el('less').addEventListener('click', () => { n = Math.max(1, n - 1); show(); });
}
