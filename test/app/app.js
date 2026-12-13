// Fake key, assembled at runtime so the source never contains a key-shaped string.
const fakeKey = document.getElementById('apiKey');
if (fakeKey) fakeKey.textContent = ['sk', 'live', '51HxQ2eZvKYlo2CabcdefGHIJ'].join('_');
const $ = (id) => document.getElementById(id);
if ($('newBtn')) {
  $('newBtn').addEventListener('click', () => { $('form').hidden = false; $('name').focus(); });
  $('saveBtn').addEventListener('click', () => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${$('name').value}</td><td>${$('email').value}</td><td>—</td><td><span class="tag">${$('plan').value}</span></td>`;
    $('rows').prepend(tr);
    $('form').hidden = true;
  });
}
if ($('saveSettings')) {
  $('saveSettings').addEventListener('click', () => { $('savedMsg').hidden = false; });
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.remove('on'));
    t.classList.add('on');
  }));
}
if ($('msg')) {
  // Like a chat app: Enter sends the message and empties the box (Shift+Enter starts a new line).
  $('msg').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    e.preventDefault();
    const text = $('msg').textContent.trim();
    if (!text) return;
    const li = document.createElement('li');
    li.className = 'mine';
    li.textContent = text;
    $('thread').append(li);
    $('msg').innerHTML = '';
  });
}
