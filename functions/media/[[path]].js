// O Cloudflare Pages ignora o cabeçalho Range nos arquivos estáticos (responde 200 com o arquivo inteiro).
// Safari/iOS exige 206 para tocar <video>. Esta função atende Range só em /media/*; o resto passa direto.
export async function onRequestGet({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  if (res.status !== 200) return res;
  const headers = new Headers(res.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('X-Content-Type-Options', 'nosniff');
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers });
  const buf = await res.arrayBuffer(); // arquivos de mídia pequenos (< 4 MB)
  const size = buf.byteLength;
  const start = m[1] ? +m[1] : Math.max(size - +m[2], 0);
  const end = m[1] ? Math.min(m[2] ? +m[2] : size - 1, size - 1) : size - 1;
  if (start > end || start >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}
