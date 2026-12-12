// Resizes embedded OwnDemo iframes to fit their content.
addEventListener('message', function (e) {
  if (!e.data || e.data.type !== 'owndemo:height') return;
  document.querySelectorAll('iframe[data-owndemo]').forEach(function (f) {
    if (f.contentWindow === e.source) f.style.height = e.data.h + 'px';
  });
});
