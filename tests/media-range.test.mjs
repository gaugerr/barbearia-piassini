// Testes da função functions/media/[[path]].js (sem dependências): node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequest } from '../functions/media/[[path]].js';

const FILE = readFileSync(new URL('../site/media/hero.mp4', import.meta.url));
let pulled, fetches = 0; // pedaços lidos do "disco" simulado e chamadas ao ASSETS

function assetsFor(files, withLength, tag) {
  return { fetch: async (req) => {
    fetches++;
    const name = new URL(req.url).pathname;
    const data = files[name];
    if (!data) return new Response('nope', { status: 404 });
    pulled = 0; let off = 0;
    const body = new ReadableStream({ pull(c) {
      if (off >= data.length) return c.close();
      c.enqueue(data.subarray(off, off += 4096)); pulled++;
    } });
    const h = { 'Content-Type': 'video/mp4', ETag: tag + name + '"', 'Cache-Control': 'public, max-age=0, must-revalidate', ...(withLength ? { 'Content-Length': String(data.length) } : {}), ...(files.extra?.[name] || {}) };
    return new Response(body, { status: 200, headers: h });
  } };
}
const files = { '/media/hero.mp4': FILE, '/media/enc.txt': Buffer.from('hello'), extra: { '/media/enc.txt': { 'Content-Encoding': 'gzip' } } };
let env, ETAG;
const call = (path, { method = 'GET', range, headers = {} } = {}) =>
  onRequest({ env, request: new Request('https://x.test' + path, { method, headers: { ...(range ? { Range: range } : {}), ...headers } }) });
const bytes = async (r) => Buffer.from(await r.arrayBuffer());
const N = FILE.length;

for (const [mode, withLength] of [['ASSETS sem Content-Length (runtime real)', false], ['ASSETS com Content-Length', true]]) {
  const tag = `"${withLength ? 'a' : 'b'}-`;
  // cada teste começa com ASSETS novo e ETag única (o cache de tamanho da função é por ETag)
  let n = 0;
  const t = (name, fn) => test(`${mode}: ${name}`, async () => {
    const id = `${tag}${++n}`;
    env = { ASSETS: assetsFor(files, withLength, id) }; ETAG = id + '/media/hero.mp4"';
    await fn();
  });
  t('GET normal: 200, arquivo inteiro e cabeçalhos', async () => {
    const r = await call('/media/hero.mp4');
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('Accept-Ranges'), 'bytes');
    if (withLength) assert.equal(r.headers.get('Content-Length'), String(N)); // o runtime real calcula ao enviar
    assert.equal(r.headers.get('Content-Type'), 'video/mp4');
    assert.equal(r.headers.get('ETag'), ETAG);
    assert.equal(r.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.ok((await bytes(r)).equals(FILE));
  });

  t('HEAD: sem corpo, com Content-Length e Accept-Ranges', async () => {
    const r = await call('/media/hero.mp4', { method: 'HEAD' });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('Content-Length'), String(N));
    assert.equal(r.headers.get('Accept-Ranges'), 'bytes');
    assert.equal((await bytes(r)).length, 0);
  });

  t('HEAD com Range: 206 sem corpo', async () => {
    const r = await call('/media/hero.mp4', { method: 'HEAD', range: 'bytes=0-9' });
    assert.equal(r.status, 206);
    assert.equal(r.headers.get('Content-Length'), '10');
    assert.equal((await bytes(r)).length, 0);
  });

  t('Range início-fim: 206 com os bytes exatos', async () => {
    const r = await call('/media/hero.mp4', { range: 'bytes=100-199' });
    assert.equal(r.status, 206);
    assert.equal(r.headers.get('Content-Range'), `bytes 100-199/${N}`);
    assert.equal(r.headers.get('Content-Length'), '100');
    assert.ok((await bytes(r)).equals(FILE.subarray(100, 200)));
  });

  t('Range atravessando limites de pedaços (4096)', async () => {
    const r = await call('/media/hero.mp4', { range: 'bytes=4090-8200' });
    assert.equal(r.status, 206);
    assert.ok((await bytes(r)).equals(FILE.subarray(4090, 8201)));
  });

  t('Range aberto (início-) e fim além do tamanho são limitados', async () => {
    let r = await call('/media/hero.mp4', { range: `bytes=${N - 10}-` });
    assert.equal(r.status, 206); assert.equal(r.headers.get('Content-Range'), `bytes ${N - 10}-${N - 1}/${N}`);
    assert.ok((await bytes(r)).equals(FILE.subarray(N - 10)));
    r = await call('/media/hero.mp4', { range: `bytes=${N - 5}-${N + 999}` });
    assert.equal(r.status, 206); assert.equal(r.headers.get('Content-Range'), `bytes ${N - 5}-${N - 1}/${N}`);
  });

  t('Range de sufixo: últimos N bytes; sufixo maior que o arquivo = arquivo inteiro', async () => {
    let r = await call('/media/hero.mp4', { range: 'bytes=-50' });
    assert.equal(r.status, 206); assert.equal(r.headers.get('Content-Range'), `bytes ${N - 50}-${N - 1}/${N}`);
    assert.ok((await bytes(r)).equals(FILE.subarray(N - 50)));
    r = await call('/media/hero.mp4', { range: `bytes=-${N + 100}` });
    assert.equal(r.status, 206); assert.equal(r.headers.get('Content-Range'), `bytes 0-${N - 1}/${N}`);
  });

  t('Range fora dos limites: 416 com Content-Range */tamanho', async () => {
    for (const range of [`bytes=${N}-`, `bytes=${N + 10}-${N + 20}`, 'bytes=-0', 'bytes=99999999999999999999-']) {
      const r = await call('/media/hero.mp4', { range });
      assert.equal(r.status, 416, range);
      assert.equal(r.headers.get('Content-Range'), `bytes */${N}`, range);
      assert.equal((await bytes(r)).length, 0);
    }
  });

  t('Range malformado, invertido ou múltiplo: ignorado (200 com o arquivo inteiro)', async () => {
    for (const range of ['abc', 'bytes=', 'bytes=-', 'bytes=a-b', 'items=0-9', 'bytes=0-1,5-6', 'bytes=5-2']) {
      const r = await call('/media/hero.mp4', { range });
      assert.equal(r.status, 200, range);
      if (withLength) assert.equal(r.headers.get('Content-Length'), String(N), range);
      assert.equal((await bytes(r)).length, N, range); // arquivo inteiro, sem Content-Range
      assert.equal(r.headers.get('Content-Range'), null, range);
    }
  });

  t('If-Range: ETag igual = 206; diferente = 200', async () => {
    let r = await call('/media/hero.mp4', { range: 'bytes=0-9', headers: { 'If-Range': ETAG } });
    assert.equal(r.status, 206); await r.body.cancel();
    r = await call('/media/hero.mp4', { range: 'bytes=0-9', headers: { 'If-Range': '"outra"' } });
    assert.equal(r.status, 200); await r.body.cancel();
  });

  t('Tamanho medido uma vez por ETag: o 2º Range não reconta o arquivo', async () => {
    fetches = 0;
    await (await call('/media/hero.mp4', { range: 'bytes=0-9' })).arrayBuffer();
    const first = fetches; fetches = 0;
    await (await call('/media/hero.mp4', { range: 'bytes=10-19' })).arrayBuffer();
    assert.equal(fetches, 1);
    assert.ok(first === (withLength ? 1 : 2), `1ª chamada fez ${first} fetch(es)`);
  });

  t('Streaming: intervalo pequeno não lê o arquivo inteiro', async () => {
    const r = await call('/media/hero.mp4', { range: 'bytes=0-99' });
    await bytes(r);
    assert.ok(pulled <= 3, `leu ${pulled} pedaços de ${Math.ceil(N / 4096)}`);
  });

  t('Com FixedLengthStream (Workers): mesmos bytes e Content-Length', async () => {
    globalThis.FixedLengthStream = class extends TransformStream { constructor(n) { super(); this.n = n; } };
    try {
      const r = await call('/media/hero.mp4', { range: 'bytes=100-199' });
      assert.equal(r.status, 206);
      assert.equal(r.headers.get('Content-Length'), '100');
      assert.ok((await bytes(r)).equals(FILE.subarray(100, 200)));
    } finally { delete globalThis.FixedLengthStream; }
  });

  t('Conteúdo com Content-Encoding não é fatiado nem anuncia Accept-Ranges', async () => {
    const r = await call('/media/enc.txt', { range: 'bytes=0-1' });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('Accept-Ranges'), null);
    assert.equal(await r.text(), 'hello');
  });

  t('Arquivo inexistente: 404 repassado', async () => {
    for (const method of ['GET', 'HEAD']) {
      const r = await call('/media/nao-existe.mp4', { method, range: 'bytes=0-9' });
      assert.equal(r.status, 404, method);
    }
  });


}

test('Path traversal e caminhos inválidos: nunca chegam ao ASSETS', async () => {
  let hits = 0; const spy = { ASSETS: { fetch: async () => { hits++; return new Response('segredo'); } } };
  const paths = ['/media/../_headers', '/media/%2e%2e/_headers', '/media/%2E%2E%2F_headers', '/media/..%2f_headers',
    '/media/..%5c_headers', '/media/a%5Cb.mp4', '/media/%00.mp4', '/outra/hero.mp4', '/media', '/mediax/hero.mp4'];
  for (const p of paths) {
    const r = await onRequest({ env: spy, request: new Request('https://x.test' + p) });
    assert.ok([400, 404].includes(r.status), `${p} -> ${r.status}`);
  }
  const bad = await onRequest({ env: spy, request: new Request('https://x.test/media/%E0%A4%A') });
  assert.equal(bad.status, 400);
  assert.equal(hits, 0);
});

test('Outros métodos passam direto para o ASSETS', async () => {
  let seen; const e = { ASSETS: { fetch: async (r) => { seen = r.method; return new Response(null, { status: 405 }); } } };
  const r = await onRequest({ env: e, request: new Request('https://x.test/media/hero.mp4', { method: 'POST', body: 'x' }) });
  assert.equal(seen, 'POST'); assert.equal(r.status, 405);
});
