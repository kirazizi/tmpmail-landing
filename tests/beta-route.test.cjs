const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const code = ts.transpileModule(fs.readFileSync('app/api/beta/route.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function setup(overrides = {}, replies = []) {
  const env = { BETA_ALLOWED_ORIGIN: 'https://tmpmail.dev', BETA_SHEET_URL: 'https://script.google.com/macros/s/test/exec', BETA_SHEET_SECRET: 'test-only-secret', TURNSTILE_SECRET_KEY: 'test-only-turnstile', ...overrides };
  const calls = [];
  const context = { exports: {}, process: { env }, URL, URLSearchParams, Uint8Array, TextDecoder, AbortSignal, require: () => ({ NextResponse: { json: (body, init) => Response.json(body, init) } }), fetch: async (...args) => { calls.push(args); const next = replies.shift(); if (next instanceof Error) throw next; if (!next) throw Error('Unexpected fetch'); return next; } };
  vm.runInNewContext(code, context);
  return { post: context.exports.POST, calls };
}
function request(body = { email: 'hello@example.com', platform: 'android', turnstileToken: 'test' }, headers = {}) {
  return new Request('https://tmpmail.dev/api/beta', { method: 'POST', headers: { origin: 'https://tmpmail.dev', 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
}
const challenge = () => Response.json({ success: true, hostname: 'tmpmail.dev', action: 'beta' });
test('missing configuration fails closed', async () => { const s = setup({ BETA_SHEET_SECRET: '' }); assert.equal((await s.post(request())).status, 503); assert.equal(s.calls.length, 0); });
test('rejects cross-origin requests', async () => { assert.equal((await setup().post(request(undefined, { origin: 'https://other.example' }))).status, 403); });
test('rejects non-JSON requests', async () => { assert.equal((await setup().post(request(undefined, { 'content-type': 'text/plain' }))).status, 415); });
test('rejects oversized actual body without trusting content-length', async () => { assert.equal((await setup().post(request('x'.repeat(2049)))).status, 413); });
test('rejects malformed JSON', async () => { assert.equal((await setup().post(request('{'))).status, 400); });
test('rejects invalid email, platform, missing token and formula prefix', async () => { for (const body of [{ email: 'bad', platform: 'android', turnstileToken: 'x' }, { email: 'a@b.co', platform: 'invalid', turnstileToken: 'x' }, { email: 'a@b.co', platform: 'android' }, { email: '=a@b.co', platform: 'android', turnstileToken: 'x' }]) assert.equal((await setup().post(request(body))).status, 400); });
test('rejects failed challenge, wrong hostname and wrong action', async () => { for (const answer of [{ success: false }, { success: true, hostname: 'other.example', action: 'beta' }, { success: true, hostname: 'tmpmail.dev', action: 'wrong' }]) { const s = setup({}, [Response.json(answer)]); assert.equal((await s.post(request())).status, 403); assert.equal(s.calls.length, 1); } });
test('upstream failure never reports success', async () => { for (const reply of [new Response('', { status: 500 }), Response.json({ success: false }), new Response('not JSON'), new Error('timeout')]) assert.equal((await setup({}, [challenge(), reply]).post(request())).status, 502); });
test('sends subscriber data and secret in POST body, not URL', async () => { const s = setup({}, [challenge(), Response.json({ success: true })]); const res = await s.post(request()); assert.equal(res.status, 200); assert.equal((await res.json()).success, true); const [url, options] = s.calls[1]; assert.equal(String(url), 'https://script.google.com/macros/s/test/exec'); assert.equal(options.method, 'POST'); assert.equal(JSON.parse(options.body).secret, 'test-only-secret'); assert.equal(res.headers.get('cache-control'), 'no-store'); });
test('rejects non-Google upstream configuration', async () => { assert.equal((await setup({ BETA_SHEET_URL: 'https://other.example' }).post(request())).status, 503); });
