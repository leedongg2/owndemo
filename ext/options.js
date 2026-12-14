import { CONFIG, getSettings, saveSettings } from './config.js';
import { activate, deactivate, getLicense, isPro } from './license.js';
import { deleteAll } from './db.js';

const $ = (id) => document.getElementById(id);

function msg(text, ok) {
  const p = $('licMsg');
  p.textContent = text;
  p.className = ok ? 'ok' : 'err';
  p.hidden = !text;
}

async function render() {
  const pro = await isPro();
  $('plan').textContent = pro ? 'Pro' : 'Free';
  $('plan').classList.toggle('pro', pro);
  $('freeBox').hidden = pro;
  $('proBox').hidden = !pro;
  if (pro) {
    const lic = await getLicense();
    const masked = lic && lic.key ? `${lic.key.slice(0, 4)}…${lic.key.slice(-4)}` : '';
    $('licInfo').textContent = `Key ${masked}${lic && lic.customerEmail ? ` · ${lic.customerEmail}` : ''}`;
  }
  const s = await getSettings();
  $('maskTyped').checked = !!s.maskTyped;
}

$('buy').href = CONFIG.CHECKOUT_URL;
$('buy').textContent = `Get Pro (${CONFIG.PRICE_LABEL})`;
$('ver').textContent = CONFIG.VERSION;
if (CONFIG.SUPPORT_EMAIL) {
  $('mail').href = `mailto:${CONFIG.SUPPORT_EMAIL}`;
  $('mail').textContent = CONFIG.SUPPORT_EMAIL;
} else {
  $('mail').href = `${CONFIG.SITE_URL}/#faq`;
  $('mail').target = '_blank';
  $('mail').textContent = 'see the website';
}
$('site').href = CONFIG.SITE_URL;
$('privacy').href = `${CONFIG.SITE_URL}/privacy`;

$('activate').addEventListener('click', async () => {
  msg('');
  // The license check talks to Polar, our payment provider. Ask for that one host only.
  const allowed = await chrome.permissions.request({ origins: ['https://api.polar.sh/*'] });
  if (!allowed) {
    msg('OwnDemo needs to contact Polar (our payment provider) once to check your key.', false);
    return;
  }
  $('activate').disabled = true;
  try {
    await activate($('key').value);
    $('key').value = '';
    msg('Pro is active. Enjoy!', true);
    await render();
  } catch (e) {
    msg((e && e.message) || String(e), false);
  } finally {
    $('activate').disabled = false;
  }
});

$('deactivate').addEventListener('click', async () => {
  if (!confirm('Deactivate Pro on this browser? You can activate it again with your key.')) return;
  await deactivate();
  msg('Pro was deactivated on this browser.', true);
  await render();
});

$('maskTyped').addEventListener('change', async () => {
  await saveSettings({ maskTyped: $('maskTyped').checked });
});

$('wipe').addEventListener('click', async () => {
  if (!confirm('Delete every demo stored in this browser? This can’t be undone.')) return;
  await deleteAll();
  alert('All demos were deleted.');
});

render();
