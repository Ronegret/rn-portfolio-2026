// Caso AIbueno: web en vivo solo al pulsar (pesa unos 12 MB por sus vídeos) y compartir.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s) => [...document.querySelectorAll(s)];

  const live = document.querySelector('[data-live]');
  live?.querySelector('.live-go')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://aibueno.es/'; f.title = 'AIbueno Studio en vivo'; f.loading = 'eager';
    live.replaceChildren(f);
  });

  // compartir: menú nativo del móvil si existe; si no, copia el enlace y baja a los botones
  const url = 'https://rodrigonegrete.es/aibueno/';
  const title = 'AIbueno Studio | Una agencia de IA con el precio a la vista';
  const status = document.querySelector('.copied');
  const say = (t) => { if (status) { status.textContent = t; setTimeout(() => { status.textContent = ''; }, 3000); } };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); say('Enlace copiado ✓'); }
    catch { prompt('Copia el enlace:', url); }
  };
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title, text: 'Así se cuenta y se vende una agencia de webs, apps y agentes de IA.', url }); } catch {} return; }
    await copy();
    document.getElementById('compartir')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copy));
})();
