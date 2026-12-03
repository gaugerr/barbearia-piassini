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

Conteúdo provisório (preços, número da casa, fotos de placeholder) está marcado com comentários no HTML.
