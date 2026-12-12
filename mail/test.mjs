// Local test for the support inbox Worker. Feeds sample messages through
// ingest() into a real SQLite database built from schema.sql, checks what was
// stored, and compares the MIME reader with postal-mime on the same messages.
// Run: npm test   (Node 22+, uses node:sqlite)
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import PostalMime from 'postal-mime';
import worker, { ingest, authSummary, mailboxOf } from './worker.js';
import { parseMail, decodeWords } from './mime.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

// Minimal stand-in for the D1 binding: prepare(sql).bind(...).run() / .first()
const d1 = (database) => ({
  prepare(sql) {
    return {
      bind(...args) {
        const vals = args.map((v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v));
        return {
          async run() {
            const r = database.prepare(sql).run(...vals);
            return { success: true, meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes } };
          },
          async first() {
            return database.prepare(sql).get(...vals) ?? null;
          },
        };
      },
    };
  },
});
const env = { DB: d1(db) };

const enc = (s) => (typeof s === 'string' ? new TextEncoder().encode(s) : s);

function message(raw, from = 'sender@example.com', to = 'support@owndemo.cloud', chunk = 4096) {
  const bytes = enc(raw);
  const head = new TextDecoder().decode(bytes.subarray(0, 8192)).split(/\r?\n\r?\n/)[0];
  const headers = new Headers();
  for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) headers.append(line.slice(0, i).trim(), line.slice(i + 1).trim());
  }
  let off = 0;
  const stream = new ReadableStream({
    pull(ctrl) {
      if (off >= bytes.length) return ctrl.close();
      ctrl.enqueue(bytes.subarray(off, off + chunk));
      off += chunk;
    },
  });
  return { from, to, headers, raw: stream, rawSize: bytes.length, rejected: null, setReject(r) { this.rejected = r; } };
}

const b64 = (s) => Buffer.from(s).toString('base64').replace(/.{76}/g, '$&\r\n');
const lines = (...l) => l.join('\r\n');

const samples = {
  polar: lines(
    'From: "Polar" <noreply@polar.sh>',
    'To: support@owndemo.cloud',
    'Subject: =?UTF-8?B?' + Buffer.from('Verify your support email — 코드').toString('base64') + '?=',
    'Message-ID: <abc123@polar.sh>',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="b1"',
    '',
    '--b1',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: quoted-printable',
    '',
    'Your verification code is 482913. It expires in 10 minutes. =E2=9C=85 This line is long enough to need a sof=',
    't break.',
    '--b1',
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64('<html><body><p>Your verification code is <b>482913</b>.</p></body></html>'),
    '--b1--',
    ''
  ),
  htmlOnly: lines(
    'From: Customer <buyer@example.org>',
    'To: support@owndemo.cloud',
    'Reply-To: Buyer Alt <alt@example.org>',
    'Subject: License question',
    'Message-ID: <q1@example.org>',
    'In-Reply-To: <prev@owndemo.cloud>',
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=utf-8',
    '',
    '<div>Hi,<br>my key says <i>invalid</i> &amp; I bought it today.</div><style>p{}</style>',
    ''
  ),
  attachment: lines(
    'From: someone@example.net',
    'To: support@owndemo.cloud',
    'Subject: Screenshot',
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="m1"',
    '',
    '--m1',
    'Content-Type: text/plain; charset=us-ascii',
    '',
    'See attached.',
    '--m1',
    'Content-Type: image/png; name="shot.png"',
    'Content-Disposition: attachment; filename="shot.png"',
    'Content-Transfer-Encoding: base64',
    '',
    b64(Buffer.alloc(3000, 7)),
    '--m1--',
    ''
  ),
  nested: lines(
    'From: =?ISO-8859-1?Q?Andr=E9?= <andre@example.fr>',
    'To: support@owndemo.cloud',
    'Subject: =?ISO-8859-1?Q?Caf=E9_?= =?ISO-8859-1?Q?cr=E8me?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary=outer',
    '',
    'This is a multi-part message in MIME format.',
    '--outer',
    'Content-Type: multipart/alternative; boundary="inner"',
    '',
    '--inner',
    'Content-Type: text/plain; charset=ISO-8859-1',
    'Content-Transfer-Encoding: quoted-printable',
    '',
    'Bonjour, le d=E9mo ne marche pas.',
    '--inner',
    'Content-Type: text/html; charset=ISO-8859-1',
    '',
    '<p>Bonjour</p>',
    '--inner--',
    '--outer',
    'Content-Type: application/pdf',
    "Content-Disposition: attachment; filename*=UTF-8''re%C3%A7u%20%E2%82%AC.pdf",
    'Content-Transfer-Encoding: base64',
    '',
    b64(Buffer.alloc(1234, 1)),
    '--outer',
    'Content-Type: text/plain; name="=?UTF-8?B?' + Buffer.from('노트.txt').toString('base64') + '?="',
    'Content-Disposition: attachment',
    '',
    'note',
    '--outer--',
    ''
  ),
  korean: lines(
    'From: user@example.kr',
    'To: support@owndemo.cloud',
    'Subject: =?EUC-KR?B?' + Buffer.from([0xb9, 0xae, 0xc0, 0xc7]).toString('base64') + '?=',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="ks_c_5601-1987"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from([0xbe, 0xc8, 0xb3, 0xe7, 0xc7, 0xcf, 0xbc, 0xbc, 0xbf, 0xe4]).toString('base64'),
    ''
  ),
  lfOnly: [
    'From: lf@example.com',
    'To: support@owndemo.cloud',
    'Subject: Unix line endings',
    'Content-Type: multipart/alternative; boundary=zz',
    '',
    '--zz',
    'Content-Type: text/plain',
    '',
    'plain body here',
    '--zz--',
    '',
  ].join('\n'),
};

// ~2.4 MB attachment after a text part: stored truncated, text still read
const bigAttach = lines(
  'From: big@example.com',
  'To: support@owndemo.cloud',
  'Subject: Big screenshot',
  'Content-Type: multipart/mixed; boundary=B',
  '',
  '--B',
  'Content-Type: text/plain',
  '',
  'The editor freezes, recording attached.',
  '--B',
  'Content-Type: video/webm; name=rec.webm',
  'Content-Transfer-Encoding: base64',
  '',
  b64(Buffer.alloc(1_800_000, 3)),
  '--B--',
  ''
);
// ~2.5 MB single-part message
const huge = 'From: huge@example.com\r\nTo: support@owndemo.cloud\r\nSubject: Huge\r\n\r\n' + 'x'.repeat(2_500_000);

const order = ['polar', 'htmlOnly', 'attachment', 'nested', 'korean', 'lfOnly'];
for (const k of order) await ingest(message(samples[k]), env);
await ingest(message(bigAttach), env);
await ingest(message(huge), env);

const rows = db.prepare('SELECT id, hdr_from, hdr_reply_to, subject, message_id, in_reply_to, text_body, attachments, parse_error, raw_size, truncated, length(raw) AS raw_len, status FROM inbox ORDER BY id').all();
const by = Object.fromEntries(order.map((k, i) => [k, rows[i]]));
const [big, hg] = rows.slice(order.length);

let ok = true;
const check = (name, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
  if (!cond) ok = false;
};
const att = (r) => JSON.parse(r.attachments);

check('8 rows stored', rows.length === 8);
check('UTF-8 B-encoded subject decoded', by.polar.subject === 'Verify your support email — 코드');
check('quoted display name tidied', by.polar.hdr_from === 'Polar <noreply@polar.sh>');
check('quoted-printable body with soft break', by.polar.text_body.includes('482913') && by.polar.text_body.includes('✅') && by.polar.text_body.includes('soft break.'));
check('message-id kept', by.polar.message_id === '<abc123@polar.sh>');
check('html-only body turned into text', by.htmlOnly.text_body === 'Hi,\nmy key says invalid & I bought it today.');
check('reply-to kept', by.htmlOnly.hdr_reply_to === 'Buyer Alt <alt@example.org>');
check('in-reply-to kept', by.htmlOnly.in_reply_to === '<prev@owndemo.cloud>');
check('attachment listed with decoded size', att(by.attachment).length === 1 && att(by.attachment)[0].name === 'shot.png' && att(by.attachment)[0].size === 3000);
check('ISO-8859-1 Q words joined', by.nested.subject === 'Café crème' && by.nested.hdr_from === 'André <andre@example.fr>');
check('nested multipart text found', by.nested.text_body === 'Bonjour, le démo ne marche pas.');
check('RFC 2231 and encoded-word filenames', JSON.stringify(att(by.nested).map((a) => [a.name, a.size])) === JSON.stringify([['reçu €.pdf', 1234], ['노트.txt', 4]]));
check('EUC-KR (ks_c_5601-1987) decoded', by.korean.subject === '문의' && by.korean.text_body === '안녕하세요');
check('LF-only line endings', by.lfOnly.text_body.trim() === 'plain body here');
check('big attachment: raw truncated, text still read', big.truncated === 1 && big.raw_len === 1_900_000 && big.text_body.trim() === 'The editor freezes, recording attached.' && att(big)[0].name === 'rec.webm');
check('huge single part: truncated, text capped', hg.truncated === 1 && hg.raw_len === 1_900_000 && hg.text_body.length === 100_000 && hg.parse_error === 'raw truncated to storage cap');
check('raw size recorded', hg.raw_size > 2_500_000);
check('status defaults to new', rows.every((r) => r.status === 'new'));

// ---- Security ----
const cfAuth = 'Authentication-Results: mx.cloudflare.net; dkim=pass header.d=notifications.polar.sh header.s=resend header.b=X/ww0V2L;\r\n' +
  ' dmarc=pass header.from=notifications.polar.sh policy.dmarc=reject; spf=pass (mx.cloudflare.net: domain of x@mail.polar.sh; designates 1.2.3.4) smtp.mailfrom=x@mail.notifications.polar.sh';
const forgedLater = 'Authentication-Results: mx.cloudflare.net; dmarc=pass header.from=bank.example';
const authed = [cfAuth, forgedLater, 'From: Polar <mail@notifications.polar.sh>', 'To: support@owndemo.cloud', 'Subject: Authed', '', 'hello', ''].join('\r\n');
const forgedFirst = ['Authentication-Results: evil.example; dmarc=pass header.from=polar.sh', 'From: Polar <billing@polar.sh>', 'To: support@owndemo.cloud', 'Subject: Forged', '', 'pay here', ''].join('\r\n');
const plain = 'From: a@example.com\r\nTo: support@owndemo.cloud\r\nSubject: Plain\r\n\r\nhi\r\n';

const authedMsg = message(authed);
await worker.email(authedMsg, env);
await worker.email(message(forgedFirst), env);
const spam = message('From: s@spam.example\r\nTo: jsmith@owndemo.cloud\r\nSubject: Spam\r\n\r\nbuy\r\n', 's@spam.example', 'jsmith@owndemo.cloud');
await worker.email(spam, env);
const tagged = message('From: t@example.com\r\nTo: support+bug@owndemo.cloud\r\nSubject: Tagged\r\n\r\nhi\r\n', 't@example.com', 'Support+Bug@OwnDemo.cloud');
await worker.email(tagged, env);
const sec = message('From: r@example.com\r\nTo: security@owndemo.cloud\r\nSubject: Vuln report\r\n\r\nhi\r\n', 'r@example.com', 'security@owndemo.cloud');
await worker.email(sec, env);
// Storage limit reached: raw dropped, text kept
await ingest(message(plain.replace('Plain', 'Over limit')), env, { dayRaw: 1, totalRaw: 1 });
// Older schema without the auth column still stores the message
const oldDb = new DatabaseSync(':memory:');
oldDb.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8').replace('  auth TEXT,\n', ''));
await ingest(message(plain), { DB: d1(oldDb) });

const one = (subject) => db.prepare('SELECT subject, auth, text_body, parse_error, length(raw) AS raw_len FROM inbox WHERE subject = ?').get(subject);
check('auth: Cloudflare verdict read from the first field only', one('Authed').auth === 'dmarc=pass(notifications.polar.sh) dkim=pass(notifications.polar.sh) spf=pass(mail.notifications.polar.sh)');
check('auth: look-alike first field marked unverified', one('Forged').auth === 'unverified');
check('auth: none without a field', one('Over limit').auth === 'none');
check('unknown mailbox refused, nothing stored', !!spam.rejected && !one('Spam'));
check('known mailbox with +tag and capitals accepted', tagged.rejected === null && !!one('Tagged'));
check('security@ accepted', sec.rejected === null && !!one('Vuln report'));
check('support@ accepted through email()', authedMsg.rejected === null);
check('storage limit: raw dropped, text kept', one('Over limit').raw_len === null && one('Over limit').text_body.trim() === 'hi' && /storage limit/.test(one('Over limit').parse_error));
check('older schema still stores the message', oldDb.prepare('SELECT COUNT(*) AS n FROM inbox').get().n === 1);
check('mailboxOf trims tags and case', mailboxOf(' Support+x@OwnDemo.cloud ') === 'support');
check('authSummary ignores parenthesised semicolons', authSummary(enc(authed + '')).startsWith('dmarc=pass(notifications.polar.sh)'));

// Differential check against postal-mime on the parseable samples
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
for (const k of order) {
  const bytes = enc(samples[k]);
  const pm = await PostalMime.parse(bytes, { attachmentEncoding: 'arraybuffer' });
  const mine = parseMail(bytes);
  const sameText = norm(mine.text) === norm(pm.text) || (!mine.text && !pm.text);
  const sameNames = JSON.stringify(mine.attachments.map((a) => a.name)) === JSON.stringify(pm.attachments.map((a) => a.filename || null));
  const sameSizes = JSON.stringify(mine.attachments.map((a) => a.size)) === JSON.stringify(pm.attachments.map((a) => a.content.byteLength));
  const head = new TextDecoder().decode(bytes).split(/\r?\n\r?\n/)[0].replace(/\r?\n[ \t]+/g, ' ');
  const subj = (head.match(/^Subject: (.*)$/im) || [])[1] || '';
  const sameSubject = decodeWords(subj) === (pm.subject || '');
  check(`matches postal-mime: ${k}`, sameText && sameNames && sameSizes && sameSubject);
  if (!(sameText && sameNames && sameSizes && sameSubject)) console.log({ k, mine: [mine.text, mine.attachments], pm: [pm.text, pm.attachments.map((a) => [a.filename, a.content.byteLength]), pm.subject] });
}

console.log(ok ? '\nALL PASS' : '\nSOME FAILED');
process.exit(ok ? 0 : 1);
