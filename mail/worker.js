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
// Deployed as the Worker "owndemo-mail" with a D1 binding named DB
// (database "owndemo-mail", schema in schema.sql). Build: npm run build.

import { decodeWords, htmlToText, parseMail } from './mime.js';

const MAX_RAW = 1_900_000; // D1 rows top out near 2 MB; keep headroom
const MAX_TEXT = 100_000;  // characters of body text kept in text_body
const MAX_HDR = 2_000;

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

export async function ingest(message, env) {
  const h = message.headers;
  const hdr = (k) => (h.get(k) || '').slice(0, MAX_HDR);
  const { bytes, total, truncated } = await readCapped(message.raw, MAX_RAW);

  const saved = await env.DB.prepare(
    'INSERT INTO inbox (received_at, env_from, env_to, hdr_from, hdr_reply_to, subject, message_id, in_reply_to, ' +
    'raw_size, truncated, raw) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)'
  ).bind(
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
    bytes.buffer
  ).run();
  const id = saved.meta.last_row_id;

  let text = null;
  let attachments = null;
  let parseError = truncated ? 'raw truncated to storage cap' : null;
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
    await ingest(message, env);
  },

  async fetch() {
    return new Response('Not found', { status: 404 });
  },
};
