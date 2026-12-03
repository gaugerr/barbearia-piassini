const root = document.documentElement;

// Abertura: pula com toque, clique ou tecla; remove o overlay do DOM ao terminar.
const overlay = document.querySelector('.intro-overlay');
if (overlay) {
  if (!root.classList.contains('intro')) {
    overlay.remove();
  } else {
    try { sessionStorage.setItem('intro', '1'); } catch (e) { /* ignora */ }
    const end = (skip) => {
      clearTimeout(timer);
      if (skip) root.classList.remove('intro');
      overlay.remove();
    };
    const timer = setTimeout(() => end(false), 2850);
    ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => end(true), { once: true }));
  }
}

// Revelação ao rolar.
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add('in'));
}

// Vídeo do hero: pausa fora da tela, com movimento reduzido ou economia de dados (fica no poster).
const hv = document.querySelector('.hero-video');
if (hv && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? hv.play().catch(() => {}) : hv.pause())).observe(hv);
}

// CTA fixo e menu do topo: aparecem quando o hero sai da tela.
const bars = document.querySelectorAll('.sticky-cta, .topnav');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => bars.forEach((b) => b.classList.toggle('show', !e.isIntersecting)))
    .observe(document.querySelector('.hero'));
}

// Galeria: clique (ou Enter) amplia a foto; clique ou Esc fecha.
const lb = document.querySelector('.lightbox');
document.querySelectorAll('.gallery figure').forEach((f) => {
  const open = () => { const i = f.querySelector('img'); lb.firstElementChild.src = i.src; lb.firstElementChild.alt = i.alt; lb.showModal(); };
  const img = f.querySelector('img'), done = () => f.classList.add('ld');
  if (img.complete) done(); else ['load', 'error'].forEach((ev) => img.addEventListener(ev, done, { once: true }));
  f.tabIndex = 0;
  f.setAttribute('role', 'button');
  f.addEventListener('click', open);
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});
lb?.addEventListener('click', () => lb.close());

// Mapa sob demanda: o iframe só existe depois do clique.
const mapBox = document.querySelector('.map');
mapBox?.querySelector('.map-load').addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = mapBox.dataset.src;
  f.title = 'Localização da Barbearia Piassini';
  f.loading = 'lazy';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  mapBox.replaceChildren(f);
});
