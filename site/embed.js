// Resizes embedded OwnDemo iframes to fit their content.
addEventListener('message', function (e) {
  var d = e.data;
  var h = d && d.type === 'owndemo:height' && +d.h;
  if (!(h > 0 && h < 20000)) return;
  document.querySelectorAll('iframe[data-owndemo]').forEach(function (f) {
    if (f.contentWindow === e.source) f.style.height = h + 'px';
  });
});
