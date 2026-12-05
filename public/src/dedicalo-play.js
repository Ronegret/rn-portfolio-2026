// Caso Dedícalo Play: aparición al bajar, el vinilo (el audio solo se descarga al pulsar), juego en vivo al pulsar y compartir.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

  const rv = $$('.rv');
  if (calm || !('IntersectionObserver' in window)) rv.forEach((e) => e.classList.add('vis'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
    rv.forEach((e) => io.observe(e));
  }

  // vinilo: preload="none", así los ~2,9 MB del mp3 no se bajan al abrir el caso
  const audio = $('#vp-audio'), disc = $('#vp-disc'), needle = $('#vp-needle'), btn = $('#vp-btn');
  const iconPlay = $('#vp-icon-play'), iconPause = $('#vp-icon-pause'), bar = $('#vp-bar'), timeEl = $('#vp-time'), prog = $('#vp-progress');
  if (audio && btn) {
    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const set = (p) => {
      disc.classList.toggle('playing', p); needle.classList.toggle('on', p);
      iconPlay.style.display = p ? 'none' : ''; iconPause.style.display = p ? '' : 'none';
      btn.setAttribute('aria-label', p ? 'Pausar' : 'Reproducir');
    };
    btn.addEventListener('click', () => {
      if (audio.paused) { audio.play().catch(() => set(false)); set(true); } else { audio.pause(); set(false); }
    });
    audio.addEventListener('timeupdate', () => {
      if (!audio.duration) return;
      bar.style.width = (audio.currentTime / audio.duration) * 100 + '%';
      timeEl.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
    });
    audio.addEventListener('ended', () => set(false));
    prog.addEventListener('click', (e) => {
      if (!audio.duration) return;
      const r = prog.getBoundingClientRect();
      audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
    });
  }

  // juego en vivo: el iframe solo se carga cuando se pide
  const live = $('[data-live]');
  live?.querySelector('.btn')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://play.dedicalo.es/how-to-play'; f.title = 'Dedícalo Play en vivo'; f.loading = 'eager';
    live.replaceChildren(f);
  });

  // compartir: menú nativo si existe; si no, copia el enlace y baja a los botones
  const url = 'https://rodrigonegrete.es/dedicalo-play/';
  const title = 'Dedícalo Play | Caso de estudio: un juego musical de fiesta';
  const status = $('.dpc-copied');
  const say = (t) => { if (status) { status.textContent = t; setTimeout(() => { status.textContent = ''; }, 3000); } };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); say('Enlace copiado ✓'); }
    catch { prompt('Copia el enlace:', url); }
  };
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title, text: 'Así se diseñó un juego musical de fiesta.', url }); } catch {} return; }
    await copy();
    $('#compartir')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copy));
})();
