const $ = (id) => document.getElementById(id);

async function refresh() {
  const ok = await chrome.permissions.contains({ origins: ['<all_urls>'] });
  $('grant').hidden = ok;
  $('granted').hidden = !ok;
  if (ok) $('denied').hidden = true;
}

$('grant').addEventListener('click', async () => {
  const ok = await chrome.permissions.request({ origins: ['<all_urls>'] });
  $('denied').hidden = ok;
  await refresh();
});

refresh();
