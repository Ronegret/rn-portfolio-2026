// Caso Mariani: revelado al hacer scroll, vídeos solo a la vista, azúcar glas al hacer clic (eco de mariani.rodd.es) y compartir.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s) => [...document.querySelectorAll(s)];

  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    seen.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; seen.observe(el); });

  const vids = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; if (!calm) v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.3 });
  $$('video[data-auto]').forEach((v) => { if (calm) v.controls = true; vids.observe(v); });
  const hv = document.querySelector('.hero-v video');
  if (hv && calm) { hv.removeAttribute('autoplay'); hv.pause(); hv.controls = true; }

  // compartir: menú nativo del móvil si existe; si no, copia el enlace y baja a los botones
  const url = 'https://rodrigonegrete.es/mariani/';
  const title = 'Mariani Tasty’s | Una pastelería chilena en Florida, hecha con Claude';
  const status = document.querySelector('.copied');
  const say = (t) => { if (status) { status.textContent = t; setTimeout(() => { status.textContent = ''; }, 3000); } };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); say('Enlace copiado ✓'); }
    catch { prompt('Copia el enlace:', url); }
  };
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title, text: 'Así se hizo la web de una pastelería chilena en Florida.', url }); } catch {} return; }
    await copy();
    document.getElementById('compartir')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copy));

  // web en vivo: el iframe solo se carga cuando se pide, para no pesar al abrir el caso
  const live = document.querySelector('[data-live]');
  live?.querySelector('.live-go')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://mariani.rodd.es/'; f.title = 'Mariani Tasty’s en vivo'; f.loading = 'eager';
    f.allow = 'microphone; clipboard-write';
    live.replaceChildren(f);
  });

  // azúcar glas: una onda y destellos en cada clic
  if (calm) return;
  const cols = ['#f7b6c4', '#c4466d', '#fbecd2', '#c5ead9', '#ffffff'];
  const pop = (cls, x, y, frames, opts) => {
    const el = document.createElement('i');
    el.className = cls; el.style.left = x + 'px'; el.style.top = y + 'px';
    document.body.append(el);
    el.animate(frames, opts).finished.then(() => el.remove(), () => el.remove());
    return el;
  };
  addEventListener('pointerdown', (e) => {
    pop('ripple', e.clientX, e.clientY, [{ opacity: 1, width: '14px', height: '14px' }, { opacity: 0, width: '90px', height: '90px' }], { duration: 600, easing: 'ease-out' });
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.28, d = 30 + Math.random() * 60, sz = 0.5 + Math.random() * 0.8;
      const s = pop('sugar', e.clientX, e.clientY, [
        { transform: `translate(-50%,-50%) scale(${sz})`, opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 30}px)) scale(0)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.1,1)' });
      s.style.setProperty('--c', cols[i % cols.length]);
    }
  }, { passive: true });
})();
