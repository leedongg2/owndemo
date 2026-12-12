// OwnDemo support inbox — Cloudflare Email Routing → this Worker → D1.
//
// Every message sent to the support address is stored in D1: decoded sender
// and subject, the plain-text body for quick reading, an attachment list, and
// the raw MIME (capped) so nothing is lost. Nothing is forwarded to anyone's
// personal inbox and nothing is sent automatically; replies are written later.
//
// The raw message is saved first and parsed second, so a message that is too
// big or too odd to parse is still kept.
//
// Security:
// - Mail to addresses other than the mailboxes below is refused during the SMTP
//   exchange (the sender gets a bounce), so spam to made-up addresses never
//   lands in the inbox.
// - Each row keeps Cloudflare's own SPF/DKIM/DMARC verdict in `auth`, so whoever
//   reads the inbox can tell a real Polar or Google notice from a look-alike.
// - Raw MIME stops being kept once the inbox holds a lot of it (LIMITS), so a
//   flood of large messages can't fill the database; text is still kept.
//
// Deployed as the Worker "owndemo-mail" with a D1 binding named DB
// (database "owndemo-mail", schema in schema.sql). Build: npm run build.

import { decodeWords, htmlToText, parseMail } from './mime.js';

const MAX_RAW = 1_900_000; // D1 rows top out near 2 MB; keep headroom
const MAX_TEXT = 100_000;  // characters of body text kept in text_body
const MAX_HDR = 2_000;
export const LIMITS = { dayRaw: 50_000_000, totalRaw: 300_000_000 }; // bytes of raw MIME kept

// Published and conventional mailboxes; everything else is refused.
export const MAILBOXES = new Set([
  'support', 'security', 'privacy', 'hello', 'contact', 'info', 'billing', 'sales', 'legal', 'postmaster', 'abuse',
]);
export const mailboxOf = (addr) => String(addr || '').trim().toLowerCase().split('@')[0].split('+')[0];

// Read the whole stream (so the message counts as consumed) but keep only the
// first `max` bytes.
async function readCapped(stream, max) {
  const reader = stream.getReader();
  const chunks = [];
  let kept = 0;
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (kept < max) {
      const part = value.byteLength > max - kept ? value.subarray(0, max - kept) : value;
      chunks.push(part);
      kept += part.byteLength;
    }
  }
  const bytes = new Uint8Array(kept);
  let off = 0;
  for (const c of chunks) {
    bytes.set(c, off);
    off += c.byteLength;
  }
  return { bytes, total, truncated: total > kept };
}

function tidyAddress(v) {
  return decodeWords(v).replace(/^"([^"]*)"\s*</, '$1 <').slice(0, MAX_HDR);
}

// Split "a; b (c; d); e" on top-level semicolons, dropping (comments) and keeping "quoted" text.
function splitTop(s) {
  const parts = [];
  let cur = '';
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '\\') {
        i++;
        continue;
      }
      if (c === '"') quoted = false;
      cur += c;
      continue;
    }
    if (c === '(') {
      depth++;
      continue;
    }
    if (c === ')') {
      if (depth) depth--;
      continue;
    }
    if (depth) continue;
    if (c === '"') quoted = true;
    if (c === ';') {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  parts.push(cur);
  return parts;
}

// Email Routing prepends its own Authentication-Results field. Cloudflare's docs: read only that
// first field and only trust it if its authserv-id is mx.cloudflare.net — senders can add
// look-alike fields further down, and Headers.get() would merge them all.
// Returns e.g. "dmarc=pass(polar.sh) dkim=pass(polar.sh) spf=pass(mail.polar.sh)",
// "unverified" (first field not from Cloudflare) or "none" (no field at all).
export function authSummary(bytes) {
  const head = new TextDecoder().decode(bytes.subarray(0, 65536)).split(/\r?\n\r?\n/)[0].replace(/\r?\n[ \t]+/g, ' ');
  const line = head.split(/\r?\n/).find((l) => /^authentication-results\s*:/i.test(l));
  if (!line) return 'none';
  const parts = splitTop(line.slice(line.indexOf(':') + 1));
  const id = (parts.shift() || '').trim().split(/\s+/)[0].toLowerCase();
  if (id !== 'mx.cloudflare.net') return 'unverified';
  const out = { dmarc: [], dkim: [], spf: [] };
  const prop = {
    dmarc: /\bheader\.from=([^\s;]+)/i,
    dkim: /\bheader\.d=([^\s;]+)/i,
    spf: /\bsmtp\.mailfrom=(?:[^\s;@]*@)?([^\s;]+)/i,
  };
  for (const p of parts) {
    const m = p.match(/^\s*(dmarc|dkim|spf)\s*=\s*([a-z]+)/i);
    if (!m) continue;
    const method = m[1].toLowerCase();
    const pm = p.match(prop[method]);
    out[method].push(pm ? `${m[2].toLowerCase()}(${pm[1].toLowerCase()})` : m[2].toLowerCase());
  }
  return ['dmarc', 'dkim', 'spf']
    .map((k) => `${k}=${out[k].length ? [...new Set(out[k])].join(',') : 'none'}`)
    .join(' ')
    .slice(0, 500);
}

async function rawAllowed(env, limits) {
  try {
    const since = new Date(Date.now() - 864e5).toISOString();
    const r = await env.DB.prepare(
      'SELECT COALESCE(SUM(length(raw)), 0) AS total, ' +
      'COALESCE(SUM(CASE WHEN received_at > ?1 THEN length(raw) ELSE 0 END), 0) AS day FROM inbox'
    ).bind(since).first();
    return !(r && (r.total > limits.totalRaw || r.day > limits.dayRaw));
  } catch {
    return true; // never lose a message over a failed size check
  }
}

const COLS = 'received_at, env_from, env_to, hdr_from, hdr_reply_to, subject, message_id, in_reply_to, raw_size, truncated, raw';

export async function ingest(message, env, limits = LIMITS) {
  const h = message.headers;
  const hdr = (k) => (h.get(k) || '').slice(0, MAX_HDR);
  const { bytes, total, truncated } = await readCapped(message.raw, MAX_RAW);
  const keepRaw = await rawAllowed(env, limits);
  let auth = 'none';
  try {
    auth = authSummary(bytes);
  } catch {}

  const vals = [
    new Date().toISOString(),
    message.from,
    message.to,
    tidyAddress(hdr('from')),
    tidyAddress(hdr('reply-to')),
    decodeWords(hdr('subject')).slice(0, MAX_HDR),
    hdr('message-id'),
    hdr('in-reply-to'),
    message.rawSize ?? total,
    truncated ? 1 : 0,
    keepRaw ? bytes.buffer : null,
  ];
  let saved;
  try {
    saved = await env.DB.prepare(
      `INSERT INTO inbox (${COLS}, auth) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
    ).bind(...vals, auth).run();
  } catch {
    // Older schema without the auth column: still keep the message.
    saved = await env.DB.prepare(
      `INSERT INTO inbox (${COLS}) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
    ).bind(...vals).run();
  }
  const id = saved.meta.last_row_id;

  let text = null;
  let attachments = null;
  let parseError = truncated ? 'raw truncated to storage cap' : keepRaw ? null : 'raw not kept: inbox storage limit reached';
  try {
    const mail = parseMail(bytes);
    const body = mail.text && mail.text.trim() ? mail.text : mail.html ? htmlToText(mail.html) : '';
    text = body.slice(0, MAX_TEXT);
    attachments = JSON.stringify(mail.attachments);
  } catch (err) {
    parseError = 'parse failed: ' + String((err && err.message) || err).slice(0, 400);
  }
  await env.DB.prepare('UPDATE inbox SET text_body = ?1, attachments = ?2, parse_error = ?3 WHERE id = ?4')
    .bind(text, attachments, parseError, id)
    .run();
}

export default {
  async email(message, env) {
    if (!MAILBOXES.has(mailboxOf(message.to))) {
      message.setReject('No such mailbox. Please write to support@owndemo.cloud.');
      return;
    }
    await ingest(message, env);
  },

  async fetch() {
    return new Response('Not found', { status: 404 });
  },
};
