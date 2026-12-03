#!/usr/bin/env python3
"""Serve site/ em http://localhost:8080 com suporte a Range (o http.server padrão não tem; o Safari/iOS exige para vídeo)."""
import os, re, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


def _headers(root):
    # lê só o bloco /* do _headers (formato do Cloudflare Pages)
    try:
        lines = open(os.path.join(root, '_headers'), encoding='utf-8').read().splitlines()
    except OSError:
        return []
    return [tuple(l.strip().split(': ', 1)) for l in lines if l.startswith('  ') and ': ' in l]


class Handler(SimpleHTTPRequestHandler):
    rng = None

    def send_head(self):
        self.rng = None
        path = self.translate_path(self.path)
        m = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range', ''))
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        if m[1]:
            start, end = int(m[1]), min(int(m[2] or size - 1), size - 1)
        else:  # sufixo: bytes=-N
            start, end = max(size - int(m[2] or 0), 0), size - 1
        if start > end:
            self.send_error(416)
            return None
        f = open(path, 'rb')
        f.seek(start)
        self.rng = (start, end)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        return f

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        for k, v in _headers(self.directory):
            self.send_header(k, v)
        self.send_header('Cache-Control', 'no-cache')  # dev: o celular não fica com CSS/JS antigo
        super().end_headers()

    def copyfile(self, src, dst):
        if not self.rng:
            return super().copyfile(src, dst)
        left = self.rng[1] - self.rng[0] + 1
        while left > 0 and (buf := src.read(min(65536, left))):
            dst.write(buf)
            left -= len(buf)

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass  # o navegador cancelou o download (comum em vídeo)


if __name__ == '__main__':
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    ThreadingHTTPServer(('0.0.0.0', port), partial(Handler, directory=root)).serve_forever()
