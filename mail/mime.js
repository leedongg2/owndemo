// Small MIME reader for the support inbox. It extracts what a human needs to
// read a support message (decoded headers, the plain-text body, an attachment
// list) and skips decoding attachments, so it stays cheap on CPU.
// Tested against postal-mime in test.mjs.

const utf8 = new TextDecoder('utf-8');

function decoder(charset) {
  let cs = String(charset || 'utf-8').trim().replace(/^"|"$/g, '').toLowerCase();
  if (cs === 'utf8') cs = 'utf-8';
  if (cs === 'cp949' || cs === 'ks_c_5601') cs = 'euc-kr';
  try {
    return new TextDecoder(cs);
  } catch {
    return utf8;
  }
}

function indexOfSeq(buf, seq, from = 0) {
  const first = seq[0];
  for (let i = buf.indexOf(first, from); i !== -1 && i <= buf.length - seq.length; i = buf.indexOf(first, i + 1)) {
    let j = 1;
    while (j < seq.length && buf[i + j] === seq[j]) j++;
    if (j === seq.length) return i;
  }
  return -1;
}

function binaryString(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  return s;
}

function bytesFromBinary(s) {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 255;
  return out;
}

// RFC 2047 encoded words: =?charset?B|Q?text?=
export function decodeWords(value) {
  if (!value) return '';
  return String(value)
    .replace(/(=\?[^?\s]+\?[bBqQ]\?[^?\s]*\?=)\s+(?==\?[^?\s]+\?[bBqQ]\?[^?\s]*\?=)/g, '$1')
    .replace(/=\?([^?\s]+)\?([bBqQ])\?([^?\s]*)\?=/g, (all, charset, enc, text) => {
      try {
        let bin;
        if (enc.toUpperCase() === 'B') bin = atob(text.replace(/[^A-Za-z0-9+/]/g, ''));
        else bin = text.replace(/_/g, ' ').replace(/=([0-9A-Fa-f]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
        return decoder(charset.split('*')[0]).decode(bytesFromBinary(bin));
      } catch {
        return all;
      }
    });
}

function parseHeaders(bytes) {
  const text = utf8.decode(bytes).replace(/\r?\n[ \t]+/g, ' ');
  const headers = new Map();
  for (const line of text.split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i <= 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    if (!headers.has(key)) headers.set(key, line.slice(i + 1).trim());
  }
  return headers;
}

// "type/subtype; a=b; name*=UTF-8''%E2%82%AC" → { value, params }
export function parseStructured(value) {
  const parts = [];
  let cur = '';
  let quoted = false;
  for (const ch of String(value || '')) {
    if (ch === '"') quoted = !quoted;
    if (ch === ';' && !quoted) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  parts.push(cur);
  const params = {};
  const ext = {};
  for (const p of parts.slice(1)) {
    const i = p.indexOf('=');
    if (i < 0) continue;
    const key = p.slice(0, i).trim().toLowerCase();
    let val = p.slice(i + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1).replace(/\\(.)/g, '$1');
    const m = key.match(/^([^*]+)\*(?:(\d+)\*?)?$/);
    if (m) {
      (ext[m[1]] ||= []).push({ n: m[2] === undefined ? 0 : Number(m[2]), val, encoded: key.endsWith('*') });
    } else {
      params[key] = val;
    }
  }
  for (const [name, segs] of Object.entries(ext)) {
    segs.sort((a, b) => a.n - b.n);
    let charset = 'utf-8';
    let bin = '';
    segs.forEach((s, idx) => {
      let v = s.val;
      if (s.encoded) {
        if (idx === 0) {
          const m = v.match(/^([^']*)'[^']*'(.*)$/);
          if (m) {
            charset = m[1] || charset;
            v = m[2];
          }
        }
        bin += v.replace(/%([0-9A-Fa-f]{2})/g, (x, h) => String.fromCharCode(parseInt(h, 16)));
      } else {
        bin += v;
      }
    });
    try {
      params[name] = decoder(charset).decode(bytesFromBinary(bin));
    } catch {
      params[name] = bin;
    }
  }
  return { value: parts[0].trim().toLowerCase(), params };
}

function splitPart(buf) {
  if (buf[0] === 10) return [buf.subarray(0, 0), buf.subarray(1)];
  if (buf[0] === 13 && buf[1] === 10) return [buf.subarray(0, 0), buf.subarray(2)];
  const crlf = indexOfSeq(buf, [13, 10, 13, 10]);
  const lf = indexOfSeq(buf, [10, 10]);
  if (crlf !== -1 && (lf === -1 || crlf < lf)) return [buf.subarray(0, crlf), buf.subarray(crlf + 4)];
  if (lf !== -1) return [buf.subarray(0, lf), buf.subarray(lf + 2)];
  return [buf, buf.subarray(buf.length)];
}

function splitMultipart(body, boundary) {
  const delim = new TextEncoder().encode('--' + boundary);
  const starts = [];
  let i = indexOfSeq(body, delim, 0);
  while (i !== -1) {
    if (i === 0 || body[i - 1] === 10) starts.push(i);
    i = indexOfSeq(body, delim, i + delim.length);
  }
  const parts = [];
  for (let k = 0; k < starts.length; k++) {
    const at = starts[k] + delim.length;
    if (body[at] === 45 && body[at + 1] === 45) break; // closing delimiter "--boundary--"
    const lineEnd = body.indexOf(10, at);
    if (lineEnd === -1) break;
    let end = k + 1 < starts.length ? starts[k + 1] : body.length;
    if (k + 1 < starts.length) {
      if (body[end - 1] === 10) end--;
      if (body[end - 1] === 13) end--;
    }
    if (end > lineEnd) parts.push(body.subarray(lineEnd + 1, end));
  }
  return parts;
}

function decodeTransfer(body, encoding) {
  const enc = String(encoding || '').trim().toLowerCase();
  if (enc === 'base64') {
    let clean = binaryString(body).replace(/[^A-Za-z0-9+/]/g, '');
    if (clean.length % 4 === 1) clean = clean.slice(0, -1); // a lone 6-bit char carries no full byte
    return bytesFromBinary(atob(clean + '='.repeat((4 - (clean.length % 4)) % 4)));
  }
  if (enc === 'quoted-printable') {
    const bin = binaryString(body)
      .replace(/=\r?\n/g, '')
      .replace(/=([0-9A-Fa-f]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
    return bytesFromBinary(bin);
  }
  return body;
}

function encodedSize(body, encoding) {
  if (String(encoding || '').trim().toLowerCase() !== 'base64') return body.length;
  let n = 0;
  let pad = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 43 || c === 47) n++;
    else if (c === 61) pad++;
  }
  return Math.floor(((n + Math.min(pad, 2)) * 3) / 4) - Math.min(pad, 2);
}

export function htmlToText(html) {
  return html
    .replace(/<(script|style|head)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|li|h[1-6]|table)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Returns { text, html, attachments: [{ name, type, size }] }
export function parseMail(bytes, maxDepth = 8) {
  const out = { text: null, html: null, attachments: [] };
  const walk = (buf, depth) => {
    const [hb, body] = splitPart(buf);
    const h = parseHeaders(hb);
    const ct = parseStructured(h.get('content-type') || 'text/plain; charset=us-ascii');
    const cd = parseStructured(h.get('content-disposition') || '');
    const enc = h.get('content-transfer-encoding');
    const name = decodeWords(cd.params.filename || ct.params.name || '') || null;
    if (ct.value.startsWith('multipart/') && ct.params.boundary && depth < maxDepth) {
      for (const p of splitMultipart(body, ct.params.boundary)) walk(p, depth + 1);
      return;
    }
    const isText = ct.value === 'text/plain' || ct.value === 'text/html';
    if (isText && cd.value !== 'attachment' && !name) {
      const content = decoder(ct.params.charset).decode(decodeTransfer(body, enc));
      if (ct.value === 'text/plain' && out.text === null) out.text = content;
      if (ct.value === 'text/html' && out.html === null) out.html = content;
      return;
    }
    out.attachments.push({
      name: name || (ct.value === 'message/rfc822' ? 'attached-message.eml' : null),
      type: ct.value || null,
      size: encodedSize(body, enc),
    });
  };
  walk(bytes, 0);
  return out;
}
