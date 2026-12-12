// Local test for edge/site.js with a stubbed fetch. Run: node edge/test.mjs
import worker, { ORIGIN } from './site.js';

const calls = [];
globalThis.fetch = async (url, init) => {
  calls.push({ url: String(url), init });
  const path = new URL(url).pathname;
  if (path === '/old') return new Response(null, { status: 301, headers: { location: `${ORIGIN}/new?x=1` } });
  if (path === '/elsewhere') return new Response(null, { status: 302, headers: { location: 'https://buy.polar.sh/abc' } });
  return new Response(`body of ${path}`, { status: 200, headers: { 'content-type': 'text/html', 'x-nf-request-id': 'abc', etag: '"e1"' } });
};

let ok = true;
const check = (name, cond) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); if (!cond) ok = false; };
const req = (u, init) => new Request(u, init);

let r = await worker.fetch(req('https://www.owndemo.cloud/log?a=1'));
check('www redirects to bare domain', r.status === 301 && r.headers.get('location') === 'https://owndemo.cloud/log?a=1');

r = await worker.fetch(req('https://owndemo.cloud/privacy?ref=x', { headers: { 'If-None-Match': '"e1"', Cookie: 'secret=1', Authorization: 'Bearer t' } }));
const last = calls.at(-1);
check('path and query passed to origin', last.url === `${ORIGIN}/privacy?ref=x`);
check('conditional header forwarded', last.init.headers.get('if-none-match') === '"e1"');
check('cookie and authorization not forwarded', !last.init.headers.has('cookie') && !last.init.headers.has('authorization'));
check('body and status returned', r.status === 200 && (await r.text()) === 'body of /privacy');
check('origin request id removed', !r.headers.has('x-nf-request-id') && r.headers.get('etag') === '"e1"');

r = await worker.fetch(req('https://owndemo.cloud/old'));
check('origin redirect rewritten to our domain', r.status === 301 && r.headers.get('location') === 'https://owndemo.cloud/new?x=1');

r = await worker.fetch(req('https://owndemo.cloud/elsewhere'));
check('third-party redirect left alone', r.headers.get('location') === 'https://buy.polar.sh/abc');

const before = calls.length;
r = await worker.fetch(req('https://owndemo.cloud/', { method: 'POST', body: 'x' }));
check('POST refused without calling origin', r.status === 405 && calls.length === before);

r = await worker.fetch(req('https://owndemo.cloud/', { method: 'HEAD' }));
check('HEAD passed through', r.status === 200 && calls.at(-1).init.method === 'HEAD');

console.log(ok ? '\nALL PASS' : '\nSOME FAILED');
process.exit(ok ? 0 : 1);
