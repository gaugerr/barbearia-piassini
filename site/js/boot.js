// Roda no <head>, antes do primeiro paint: libera estados escondidos e decide se a abertura aparece.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    if (!sessionStorage.getItem('intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('intro');
    }
  } catch (e) { /* sessionStorage bloqueado: sem abertura */ }
})();
