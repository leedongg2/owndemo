// owndemo.cloud front door — Cloudflare Worker "owndemo-site".
//
// The landing site is still built and deployed to Netlify (getowndemo.netlify.app);
// this Worker serves it under owndemo.cloud by passing GET/HEAD requests through.
// www.owndemo.cloud redirects to the bare domain. Nothing is stored here.

export const ORIGIN = 'https://getowndemo.netlify.app';
const PASS_HEADERS = ['accept', 'accept-language', 'if-none-match', 'if-modified-since', 'range', 'user-agent'];

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    }

    const upstream = new URL(url.pathname + url.search, ORIGIN);
    const headers = new Headers();
    for (const k of PASS_HEADERS) {
      const v = request.headers.get(k);
      if (v) headers.set(k, v);
    }
    const res = await fetch(upstream, { method: request.method, headers, redirect: 'manual' });

    const out = new Response(res.body, res);
    const loc = out.headers.get('location');
    if (loc && loc.startsWith(ORIGIN)) out.headers.set('location', `https://${url.hostname}` + loc.slice(ORIGIN.length));
    out.headers.delete('x-nf-request-id');
    return out;
  },
};
