// Caso Jukaa: la aguja de la portada (solo a la vista y repetible), web en vivo al pulsar y compartir.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s) => [...document.querySelectorAll(s)];

  // la aguja: arranca cuando la página de manga entra en pantalla
  const pg = document.querySelector('[data-momento]');
  const go = () => { pg.classList.remove('go'); void pg.offsetWidth; pg.classList.add('go'); };
  if (pg && !calm) {
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { go(); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(pg);
    pg.querySelector('[data-otra]')?.addEventListener('click', go);
  } else pg?.classList.add('go');

  // web en vivo: el iframe solo se carga cuando se pide, para no pesar al abrir el caso
  const live = document.querySelector('[data-live]');
  live?.querySelector('.live-go')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://jukaatattoo.vercel.app/'; f.title = 'Jukaa Tattoo en vivo'; f.loading = 'eager';
    live.replaceChildren(f);
  });

  // compartir: menú nativo del móvil si existe; si no, copia el enlace y baja a los botones
  const url = 'https://rodrigonegrete.es/jukaa/';
  const title = 'Jukaa Tattoo | Anime a todo color, hecho con Claude';
  const status = document.querySelector('.copied');
  const say = (t) => { if (status) { status.textContent = t; setTimeout(() => { status.textContent = ''; }, 3000); } };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); say('Enlace copiado ✓'); }
    catch { prompt('Copia el enlace:', url); }
  };
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title, text: 'Así se hizo la web de un tatuador de anime en Santiago.', url }); } catch {} return; }
    await copy();
    document.getElementById('compartir')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copy));
})();
