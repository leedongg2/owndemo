import * as db from './db.js';
import { isPro } from './license.js';

const $ = (id) => document.getElementById(id);

function showErr(text) {
  $('err').textContent = text;
  $('err').hidden = false;
}

function openPage(path) {
  chrome.tabs.create({ url: chrome.runtime.getURL(path) });
  window.close();
}

async function renderRecent() {
  const guides = (await db.listGuides()).slice(0, 5);
  const ul = $('recent');
  ul.textContent = '';
  $('empty').hidden = guides.length > 0;
  for (const g of guides) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = g.title || 'Untitled demo';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      openPage(`editor.html?guide=${g.id}`);
    });
    const meta = document.createElement('span');
    meta.className = 'muted';
    meta.textContent = `${g.stepCount || 0} steps · ${new Date(g.updatedAt).toLocaleDateString()}`;
    li.append(a, meta);
    ul.append(li);
  }
}

async function refresh() {
  const res = await chrome.runtime.sendMessage({ type: 'od-state' });
  const state = res && res.state;
  const recording = !!(state && state.recording);
  $('idle').hidden = recording;
  $('rec').hidden = !recording;
  if (recording) {
    const steps = await db.getSteps(state.guideId);
    $('count').textContent = String(steps.length);
  } else {
    await renderRecent();
  }
  const pro = await isPro();
  $('plan').textContent = pro ? 'Pro' : 'Free';
  $('plan').classList.toggle('pro', pro);
}

$('start').addEventListener('click', async () => {
  $('err').hidden = true;
  // Ask first, while the click still counts as a user gesture.
  const granted = await chrome.permissions.request({ origins: ['<all_urls>'] });
  if (!granted) {
    showErr('OwnDemo needs to see the pages you record. Nothing you record ever leaves your computer.');
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !/^(https?|file):/.test(tab.url || '')) {
    showErr('Open a website first. Browser pages and the Chrome Web Store can’t be recorded.');
    return;
  }
  const res = await chrome.runtime.sendMessage({ type: 'od-start', tabId: tab.id });
  if (!res || !res.ok) {
    showErr((res && res.error) || 'Couldn’t start recording on this page.');
    return;
  }
  window.close();
});

$('stop').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'od-stop' });
  window.close();
});

$('discard').addEventListener('click', async () => {
  if (!confirm('Discard this recording? Its steps will be deleted.')) return;
  await chrome.runtime.sendMessage({ type: 'od-discard' });
  await refresh();
});

$('all').addEventListener('click', (e) => {
  e.preventDefault();
  openPage('editor.html');
});

$('opts').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
  window.close();
});

refresh();
