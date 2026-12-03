# Barbearia Piassini: brief visual da landing

Base visual do MVP. Em caso de conflito, vale `docs/prompt-landing.md`. Dados de contato, endereço e horários estão em `assets/info.md`.

## Identidade
- Logo: círculo bege, faixas pretas, tesouras e ilustração de barbudo. Referência de cor e tom: `assets/logo.svg` (recriação de trabalho).
- Clima: barbearia masculina, sóbria, clássica e contemporânea. Nada infantil ou neon.
- Tom de texto: direto, em português brasileiro, sem jargão.
- Palavras da marca, presentes na arte do Instagram: "Disciplina", "Execução", "Foco".

## Cores
- Fundo: `#0D0D0D`.
- Superfície: `#1C1C1C`.
- Bege: `#F1E0C2`, para texto de destaque e seções claras.
- Grafite: `#333`, só para bordas e logo.
- Texto sobre fundo escuro: bege ou branco quente `#F2EDE4`.
- Contraste: bege sobre `#333` tem cerca de 9,7:1, acima do mínimo de 4,5:1.
- Vermelho: não usar como decoração. Reservado a avisos, se houver.
- Alternância de seções: hero escuro, serviços claros, galeria escura, localização clara, rodapé escuro.

## Tipografia
- Títulos: serifa em caixa-alta, como Cinzel. Alternativas para testar: Playfair Display, DM Serif Display.
- Texto: sans-serif neutra, como Inter.
- Self-host em woff2, subset latino, `font-display: swap`, no máximo duas famílias, com dois ou três pesos cada.
- Tamanhos: título do hero de 48 a 72 px no desktop. Corpo a 16 px ou mais. Sem texto menor que 14 px.
- Caixa-alta espaçada só em rótulos curtos, como "HORÁRIOS". Nunca em parágrafos.

## Textura e fundo
- Sem grão animado. Se usado, grão estático pequeno, em baixa opacidade.
- Sem vídeo no MVP.
- Foto de fundo do hero com zoom lento, de 1,05 para 1, respeitando `prefers-reduced-motion`.

## Movimento
- Abertura de 1,6 a 2 s: logo com traços geométricos, cortina e entrada do hero. Pular com toque, clique ou tecla.
- Revelação de seções ao rolar com `IntersectionObserver`.
- Só CSS e JavaScript vanilla. Sem bibliotecas de animação.
- Sem parallax.

## Layout
- Estética editorial: seções numeradas (01, 02), espaçamento generoso, sem cards com ícones, sem gradientes decorativos.
- Serviços como lista: nome, linha pontilhada e preço alinhado à direita.
- Galeria assimétrica, em grade simples.
- Breakpoints de teste: 320, 390, 430, 768, 1024 e 1440 px. Sem rolagem horizontal.
- Botões com alto contraste e área de toque de 44 px.

## Ordem das seções
1. Hero: nome, frase "Corte e barba com disciplina e foco", botão "Chamar no WhatsApp", botão "Como chegar" e a linha de horário com "por ordem de chegada".
2. Serviços: lista com preços provisórios, marcados no HTML.
3. Galeria: slots de fotos definidos no prompt.
4. Horários: seg a sex 13:30 às 19:00; sáb 7:30 às 17:00; domingo fechado.
5. Localização: endereço e mapa sob demanda, no fim da página.
6. Rodapé: Instagram, WhatsApp e nome da barbearia.

## Interação
- Cards e itens de serviço: hover e foco visível por teclado.
- Links externos (WhatsApp, Instagram, mapa) abrem em nova aba com `rel="noopener noreferrer"`.

## Acessibilidade e desempenho
- Imagens com `alt` descritivo. Decorativas com `alt=""`.
- Foco visível em todos os elementos interativos.
- Imagens fora da dobra com `loading="lazy"`. A imagem de capa com `fetchpriority="high"`, sem lazy.
- Imagens para web em WebP, quando houver ferramenta. Originais ficam em `assets/`.
- Peso alvo: menos de 1 MB sem mídia pesada.

## Não fazer
- Agendamento online, com barbeiro ou horário.
- Preços inventados ou não confirmados.
- Bibliotecas de animação, frameworks ou Tailwind.
- Depoimentos, estatísticas ou avaliações inventadas.
- Ícones decorativos em cards.
- Publicação sem autorização explícita.
