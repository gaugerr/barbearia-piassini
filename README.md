# Barbearia Piassini

Landing estática (HTML, CSS e JS vanilla). Só a pasta `site/` é servida.

## Rodar localmente
```
python3 serve.py
```
Abra http://localhost:8080. O `serve.py` existe porque o `http.server` padrão não aceita Range, e o Safari/iOS exige isso para tocar vídeo.

## Estrutura
- `site/`: página, estilos, scripts, fontes e mídia.
- `assets/`: originais (vídeos ficam fora do Git).
- `docs/`: brief visual, prompt de execução e escopo futuro do agendamento.

## Publicação (Cloudflare Pages)
Preview: `npx wrangler pages deploy site --project-name barbearia-piassini --branch preview`. Produção só com `--branch main`, e só com autorização.
- `site/_headers`: cabeçalhos de segurança (CSP, HSTS, etc.); o `serve.py` aplica os mesmos localmente.
- `functions/media/`: o Pages ignora Range nos arquivos estáticos; essa função devolve 206 para os vídeos tocarem no Safari/iOS. Testes: `node --test tests/media-range.test.mjs` (sem dependências).
- `site/404.html`: com ela, rotas inexistentes devolvem 404 de verdade.
- Com o domínio definitivo: trocar o `og:url`/`og:image` no `index.html`, adicionar canonical, remover o `noindex`, preencher `sitemap.xml` e `robots.txt`.

Conteúdo provisório (preços, número da casa, fotos de placeholder) está marcado com comentários no HTML.
