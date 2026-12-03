// O Cloudflare Pages ignora o cabeçalho Range nos arquivos estáticos (responde 200 com o arquivo inteiro).
// Safari/iOS exige 206 para tocar <video>. Esta função atende Range em /media/* (GET e HEAD) sem
// carregar o arquivo na memória: fatia o corpo em streaming e para de ler ao passar do fim do intervalo.
// Limites: (1) o ASSETS não faz seek, então o stream sempre parte do byte 0; (2) o ASSETS não manda
// Content-Length, então o tamanho é medido contando bytes (1ª vez por ETag em cada isolate) e guardado.
// Não há multi-range: "bytes=0-1,5-6" e qualquer Range malformado são ignorados (200 com o arquivo inteiro, RFC 7233).
const RANGE = /^bytes=(\d*)-(\d*)$/;
const sizes = new Map(); // ETag -> tamanho em bytes (poucos arquivos de mídia)

function slice(body, start, end) {
  let pos = 0;
  return body.pipeThrough(new TransformStream({
    transform(chunk, ctl) {
      const from = Math.max(start - pos, 0);
      const to = Math.min(end + 1 - pos, chunk.length);
      if (to > from) ctl.enqueue(chunk.subarray(from, to));
      pos += chunk.length;
      if (pos > end) ctl.terminate(); // cancela a leitura do resto do arquivo
    },
  }));
}

// Devolve { res, size } de um GET 200; mede o tamanho (sem reter o corpo) se o ASSETS não informar.
async function load(env, request) {
  let res = await env.ASSETS.fetch(request);
  if (res.status !== 200) return { res };
  const etag = res.headers.get('ETag');
  let size = parseInt(res.headers.get('Content-Length'), 10);
  if (!(size >= 0)) size = sizes.get(etag);
  if (size === undefined) {
    size = 0;
    const reader = res.body.getReader();
    for (let r; !(r = await reader.read()).done;) size += r.value.length;
    if (etag) sizes.set(etag, size);
    res = await env.ASSETS.fetch(request);
  }
  return { res, size };
}

export async function onRequest({ request, env }) {
  const { method } = request;
  if (method !== 'GET' && method !== 'HEAD') return env.ASSETS.fetch(request);

  // O ASSETS só resolve arquivos publicados (sem acesso ao disco); esta checagem é defesa extra.
  let path;
  try { path = decodeURIComponent(new URL(request.url).pathname); } catch { return new Response('Bad Request', { status: 400 }); }
  if (!path.startsWith('/media/') || path.includes('\0') || path.includes('\\') || path.split('/').includes('..')) {
    return new Response('Not Found', { status: 404 });
  }

  const head = method === 'HEAD';
  const m = RANGE.exec(request.headers.get('Range') || '');
  const candidate = m && (m[1] || m[2]) && !(m[1] && m[2] && +m[2] < +m[1]); // sintaxe inválida: ignora
  const getReq = head ? new Request(request, { method: 'GET' }) : request;

  // GET sem Range válido: só repassa o stream (sem medir tamanho)
  if (!head && !candidate) {
    const res = await env.ASSETS.fetch(getReq);
    if (res.status !== 200) return res;
    const h = new Headers(res.headers);
    if (!h.has('Content-Encoding')) h.set('Accept-Ranges', 'bytes');
    h.set('X-Content-Type-Options', 'nosniff');
    return new Response(res.body, { status: 200, headers: h });
  }

  const { res, size } = await load(env, getReq);
  const send = (body, status, headers) => {
    if (head) { res.body?.cancel(); body = null; }
    return new Response(body, { status, headers });
  };
  if (res.status !== 200) return send(res.body, res.status, res.headers); // 304, 404...

  const headers = new Headers(res.headers);
  const encoded = headers.has('Content-Encoding'); // Range vale para bytes codificados: não fatiar
  if (!encoded) { headers.set('Accept-Ranges', 'bytes'); headers.set('Content-Length', String(size)); }
  headers.set('X-Content-Type-Options', 'nosniff');

  const ifRange = request.headers.get('If-Range');
  if (!candidate || encoded || !(size > 0) || (ifRange && ifRange !== headers.get('ETag'))) {
    return send(res.body, 200, headers);
  }
  const start = m[1] ? +m[1] : Math.max(size - +m[2], 0);
  const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (start >= size || (!m[1] && +m[2] === 0)) {
    headers.set('Content-Range', `bytes */${size}`);
    headers.delete('Content-Length');
    res.body?.cancel();
    return send(null, 416, headers);
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  let body = head ? null : slice(res.body, start, end);
  if (body && typeof FixedLengthStream === 'function') { // Workers: só assim o Content-Length vale com corpo em streaming
    const { readable, writable } = new FixedLengthStream(end - start + 1);
    body.pipeTo(writable).catch(() => {});
    body = readable;
  }
  return send(body, 206, headers);
}
