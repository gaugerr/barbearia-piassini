# Prompt de execução: MVP da landing da Barbearia Piassini

Antes de começar, leia `docs/design-brief.md` e `assets/info.md`. Em caso de conflito com o brief, vale este prompt.

## Objetivo e escopo
- MVP: landing estática em HTML, CSS e JavaScript vanilla, testada localmente.
- Não publicar na Cloudflare nem em nenhum host. Publicação só depois de pedido explícito e do checklist no fim deste prompt.
- Perfeição não é requisito. Prioridade: funcionar, ficar bonita no celular e não ter erro no console.
- Fora do MVP: agendamento, analytics, formulário, vídeo, schema, robots, sitemap, 404, `_headers` e política de privacidade.

## Pré-requisitos
- Skill de frontend design instalada no terminal local (`/plugin install frontend-design@claude-plugins-official`). Se estiver instalada, use-a como referência visual. Se não estiver, siga este prompt e informe isso.
- Não instalar dependências no projeto. Ferramentas disponíveis: Node/npx e Python 3 (servidor local com `python3 -m http.server`).

## Tarefa
Criar `site/` com uma página única (`index.html`), CSS e JS vanilla. Português brasileiro com acentuação correta.

## Restrições
- Sem frameworks, React, Tailwind ou bibliotecas de animação. Animação só com CSS (`@keyframes`, `transition`, `transform`, `opacity`, `clip-path`, `stroke-dashoffset`).
- Sem agendamento. CTA principal: WhatsApp, com mensagem pré-preenchida: `https://wa.me/5551999316268?text=Ol%C3%A1!%20Quero%20saber%20sobre%20hor%C3%A1rios%20e%20servi%C3%A7os.`
- Não inventar depoimentos, estatísticas, endereço, avaliações nem promoções.
- Preços só os genéricos da seção Serviços, marcados como provisórios.
- Sem vídeo no MVP.
- Sem `style` inline no HTML: estilos no CSS. Sem script inline: a Content Security Policy bloqueia.
- Breakpoints de teste: 320, 390, 430, 768, 1024 e 1440 px. Sem rolagem horizontal em nenhum.
- Corpo de texto a 16 px ou mais. Área de toque de 44 px. Foco visível por teclado.
- Contraste WCAG AA. Todas as imagens com `alt` descritivo; decorativas com `alt=""`.
- Respeitar `prefers-reduced-motion`.

## Abertura
Objetivo: impacto visual sem atrasar o conteúdo.
- Duração total de 1,6 a 2 s. O hero fica visível em até 2 s.
- Sequência: tela preta com logo centralizado; os traços geométricos do logo se desenham (círculo, losango, tesouras); o conjunto faz fade; uma cortina revela o hero; título e botões entram com fade e deslocamento leve; a foto de fundo faz zoom lento de 1,05 para 1.
- Texto do logo não é animado. Se o texto aparecer, é com fade.
- Pular: toque, clique ou tecla. O overlay tem `aria-hidden="true"` e é removido do DOM ao terminar.
- Mostrar uma vez por sessão (`sessionStorage`). Com `prefers-reduced-motion`, não mostrar.
- Conteúdo visível desde o primeiro paint. A cortina cobre o conteúdo; ele não começa com `opacity: 0`, porque o LCP ignora elementos invisíveis.
- Estados escondidos só valem quando o JavaScript carregou: `js/boot.js`, carregado de forma síncrona no `<head>`, adiciona `js` ao `<html>`. Sem JS, o hero aparece direto.
- Não há parallax, grão animado nem animação por linha de texto.

## Logo
- `assets/logo.svg` é uma recriação, não o original. Copiar para `site/media/logo.svg` e usar como logo de trabalho.
- Cores de referência: fundo `#F1E0C2`, grafite `#333`.
- Se o dono enviar o vetor original, substituir o arquivo e revisar a abertura.

## Paleta e tipografia
- Fundo: `#0D0D0D`. Superfície: `#1C1C1C`. Bege `#F1E0C2` para texto de destaque e seções claras. Grafite `#333` só para bordas e logo.
- Alternância de seções: hero escuro, serviços em bege com texto escuro, galeria escura, localização clara, rodapé escuro.
- Títulos: serifa em caixa-alta, como Cinzel. Texto: sans-serif neutra, como Inter.
- Self-host em `site/fonts/`, em woff2, subset latino, `font-display: swap`. Só os pesos usados. Fallback: `Georgia, serif` e `system-ui, sans-serif`.
- Fonte de título com fallback sem baixar nada: se o download das fontes não for possível, usar o fallback e informar.

## Seções, na ordem
1. **Hero:** nome "Barbearia Piassini"; frase "Corte e barba com disciplina e foco"; botão primário "Chamar no WhatsApp"; botão secundário "Como chegar" (`https://maps.app.goo.gl/qCx9JVbftK3t9z3o8`, nova aba); linha de horário: "Seg a sex 13h30–19h · Sáb 7h30–17h · por ordem de chegada".
2. **Serviços:** lista editorial, não cards. Cada item: nome, linha pontilhada, preço alinhado à direita com `font-variant-numeric: tabular-nums`. Após a lista, botão "Chamar no WhatsApp".
   - Corte masculino: R$ 35
   - Barba: R$ 25
   - Corte e barba: R$ 55
   - Degradê (fade): R$ 40
   - Acabamento e pezinho: R$ 15
   - Sobrancelha: R$ 10
   - Cada serviço tem uma frase curta, sem promessa técnica. Serviços e preços marcados com `<!-- conteúdo provisório -->`.
   - Formato do preço: `R$ 00`. Sem preço riscado, promoção ou prazo.
3. **Galeria:** slots de fotos (ver abaixo).
4. **Horários:** bloco com os horários completos, incluindo "Domingo: fechado".
5. **Localização:** endereço "R. Rui Barbosa, Bela Vista, Arroio do Meio - RS, 95940-000". Número da casa "a confirmar", marcado com `<!-- provisório -->`. Mapa em modo sob demanda (ver abaixo). Link "Abrir no Google Maps" (nova aba).
6. **Rodapé:** Instagram (`https://www.instagram.com/barbearia_piassini/`, nova aba), WhatsApp e nome da barbearia.

Seção de agendamento não aparece. No HTML, deixar apenas `<!-- agendamento: seção futura, id="agendar" -->` no lugar previsto.

## Mapa sob demanda
- Não carregar o iframe ao abrir a página. Mostrar um botão "Carregar mapa" no lugar.
- Ao clicar, o JS cria o iframe com o `src` abaixo, sem `style` inline e sem atributo `allow`.
- Atributos do iframe: `title="Localização da Barbearia Piassini"`, `loading="lazy"`, `referrerpolicy="strict-origin-when-cross-origin"`, `allowfullscreen`.
- Guardar o `src` em `data-src` no HTML.
- `src`: `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3476.1426962089427!2d-51.95422582596271!3d-29.395381420572278!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x951c610055bf6327%3A0x87c1d6e1de74684a!2sBarbearia%20Piassini!5e0!3m2!1spt-BR!2sbr!4v1796256402116!5m2!1spt-BR!2sbr`
- Nota de privacidade: o Google só recebe dados do visitante depois do clique.

## Slots de fotos
Cada slot tem um arquivo fixo em `site/media/`. Enquanto a foto real não existir, usar a foto disponível mais próxima e marcar com `<!-- placeholder: trocar -->`. Se não houver foto adequada, usar um bloco com a cor de superfície `#1C1C1C`, sem imagem.

| Slot | Uso | Proporção | Arquivo |
|---|---|---|---|
| `hero-capa` | fundo do hero | 16:9, mínimo 1920 px de largura | `media/hero-capa.webp` |
| `servico-detalhe` | ferramenta ou detalhe do serviço | 4:5 | `media/servico-detalhe.webp` |
| `barbeiro-corte` | barbeiro atendendo (com autorização) | 4:5 | `media/barbeiro-corte.webp` |
| `local-fachada` | fachada | 4:3 | `media/local-fachada.webp` |
| `local-interior` | salão | 4:3 | `media/local-interior.webp` |
| `local-bancada` | bancada e ferramentas | 1:1 | `media/local-bancada.webp` |
| `equipe` | equipe (com autorização) | 4:5 | `media/equipe.webp` |
| `galeria-01` a `galeria-06` | cortes finalizados (com autorização das pessoas visíveis) | 1:1 | `media/galeria-01.webp` a `galeria-06.webp` |

- Para o MVP: `barbeiro-corte` e `local-bancada` podem usar recortes do `assets/horarios-story.jpg`, se a resolução permitir. `hero-capa` fica como bloco de cor até haver foto própria.
- `assets/perfil-instagram.jpg` e `assets/logo-perfil.jpg` são prints de tela e não entram no site.
- Otimização para WebP: sem ferramenta instalada, usar o JPG original recortado no MVP e otimizar depois, com autorização para instalar a ferramenta.

## Estrutura
```
barbearia-piassini/
├── site/                  # única pasta servida (MVP local)
│   ├── index.html
│   ├── css/style.css      # estilos, com seções comentadas
│   ├── js/
│   │   ├── boot.js        # adiciona 'js' ao <html>; carregado no <head>
│   │   └── main.js        # abertura, pular, revelação ao rolar, mapa sob demanda
│   ├── fonts/             # woff2 self-hosted
│   └── media/             # logo.svg e fotos dos slots
├── assets/                # originais (não servidos); vídeos ficam fora do Git
├── docs/
│   ├── design-brief.md
│   ├── prompt-landing.md
│   └── booking.md         # escopo futuro do agendamento (movido de booking/README.md)
└── README.md              # como rodar localmente
```
- Remover `js/booking/` e `booking/`. Não criar pastas vazias.
- `main.js` concentra abertura, revelação e mapa. Não criar módulos separados.

## Segurança (MVP)
- Site estático: sem formulário, backend ou dados de cliente.
- Nenhum segredo no repositório: sem chaves, tokens ou senhas.
- Links externos com `target="_blank" rel="noopener noreferrer"`.
- Para teste local, Content Security Policy via `<meta http-equiv="Content-Security-Policy">`:
  ```
  default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self';
  font-src 'self'; media-src 'self'; frame-src https://www.google.com;
  connect-src 'self'; base-uri 'self'; object-src 'none'; form-action 'none'
  ```
  A meta tag não aplica `frame-ancestors`. Essa diretiva só vale em cabeçalho HTTP, então fica para a publicação.
- `_headers` (Cloudflare Pages) não é criado no MVP.

## Testes locais
- Servidor: `python3 -m http.server 8080 --directory site`. Não instalar nada.
- Verificar nos breakpoints: sem rolagem horizontal, foco visível por teclado, texto legível, mapa sob demanda funcionando.
- Verificar no console: nenhum erro, incluindo de CSP.
- Verificar com `prefers-reduced-motion` ativo (DevTools): sem abertura e sem zoom.
- Verificar pular a abertura com toque, clique e tecla.
- Verificar em celular de entrada ou com CPU limitada: sem tarefas longas durante a abertura.
- Lighthouse é opcional, pode rodar com `npx` fora do projeto. Registrar os números no relatório.
- Conferir que nenhum marcador `provisório` ficou sem ser tratado (esperado no MVP).
- Conferir que links externos têm `rel="noopener noreferrer"`.

## Entrega
1. Criar `.gitignore` com `assets/videos/` antes do primeiro commit.
2. Revisar `git status` e `git diff`. Confirmar que nenhum arquivo de `assets/` com vídeo entrou no commit.
3. Commit local com mensagem em português, após o teste local. Sem push.
4. Relatar: arquivos criados, testes feitos e o que ficou provisório.

## Checklist antes de publicar (fora do MVP)
Não publicar sem pedido explícito do dono e autorização do usuário.
- Confirmar com o dono: número da casa, funcionamento em feriados, formas de pagamento.
- Autorização por escrito para uso de imagem: barbeiro, equipe e qualquer cliente visível.
- Arquivo vetorial original do logo.
- Confirmar quem criou a arte "Disciplina / Execução / Foco" antes de usá-la.
- Trocar ou remover preços provisórios e todos os marcadores `provisório`.
- Domínio definido. Então: canonical, `og:image` absoluta, `robots.txt`, `sitemap.xml`, `404.html`, JSON-LD `BarberShop` com campos confirmados (sem preços, sem avaliações).
- Enquanto o conteúdo for provisório, `<meta name="robots" content="noindex">`.
- Analytics: Cloudflare Web Analytics, só contagem de visitas, após publicação. Atualizar a política de privacidade, curta, de uma página.
- Criar `_headers` com os cabeçalhos de segurança, mover o CSP da meta tag para o cabeçalho e incluir `frame-ancestors 'none'`.
- Lighthouse e validação de HTML em mobile.
- Publicar só em preview primeiro. Produção só com autorização explícita.
