// Caso Copeteo: entradas, cifras, motas de luz, copa de lectura, vídeos a la vista, comparador de fotos y demo de Mi Barra.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // titular letra a letra; el lector de pantalla lee la palabra entera
  const h1 = $('[data-split]');
  if (h1 && !calm) {
    const t = h1.textContent.trim();
    h1.setAttribute('aria-label', t);
    h1.innerHTML = [...t].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  }

  // 1254 -> 1.254 (es-ES no agrupa los números de cuatro cifras)
  const fmt = (n) => Math.round(n).toLocaleString('de-DE');
  const count = (el) => {
    const end = +el.dataset.count;
    if (calm || !end) return;
    const t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(count);
    if (e.target.matches('[data-count]')) count(e.target);
    seen.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.rv').forEach((el) => seen.observe(el));
  $$('.ticket dd[data-count]').forEach((el) => seen.observe(el));

  // vídeos: solo se descargan y reproducen mientras se ven
  const vids = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; if (!calm) v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: 0.35 });
  $$('video[data-auto]').forEach((v) => { if (calm) v.controls = true; vids.observe(v); });
  const hv = $('.hero-v');
  if (hv && calm) { hv.removeAttribute('autoplay'); hv.pause(); }

  // motas de polvo en el haz de la lámpara
  const cv = $('.motes'), hero = $('.hero');
  if (cv && !calm) {
    const ctx = cv.getContext('2d');
    let w, h, dpr, run = false, raf;
    const P = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, s: 0.02 + Math.random() * 0.05, o: Math.random() * 6.28 }));
    const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const beam = () => (innerWidth > 1023 ? 0.72 : 0.5);
    const frame = (t) => {
      ctx.clearRect(0, 0, w, h);
      const bx = beam();
      for (const p of P) {
        p.y -= p.s / 100; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const x = (p.x + Math.sin(t / 3000 + p.o) * 0.01) * w, y = p.y * h;
        const inBeam = Math.max(0, 1 - Math.abs(p.x - bx) / 0.16);
        ctx.globalAlpha = 0.12 + inBeam * 0.6 * (0.6 + 0.4 * Math.sin(t / 700 + p.o));
        ctx.fillStyle = '#f3dfae';
        ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
      }
      if (run) raf = requestAnimationFrame(frame);
    };
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => {
      run = e.isIntersecting && !document.hidden;
      if (run) raf = requestAnimationFrame(frame); else cancelAnimationFrame(raf);
    }).observe(hero);
  }

  // la insignia sigue al ratón, poco
  const badge = $('.badge');
  if (badge && fine && !calm) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      badge.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * 18}px`);
      badge.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * 14}px`);
    });
  }

  // copa de lectura: se llena con el scroll y toma el color de la sección
  const sip = $('.sip'), liq = $('.sip .liq');
  if (sip) {
    let tick = false;
    const upd = () => {
      tick = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      liq.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / max)).toFixed(3));
      sip.classList.toggle('on', scrollY > innerHeight * 0.6);
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    const tone = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) document.documentElement.style.setProperty('--tone', e.target.dataset.tone);
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-tone]').forEach((s) => tone.observe(s));
  }

  // el muro se mueve en horizontal: las fotos que aún no han entrado no se cargarían a tiempo con loading=lazy
  const wall = $('.wall');
  if (wall) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    $$('img', wall).forEach((i) => { i.loading = 'eager'; });
  }, { rootMargin: '600px 0px' }).observe(wall);

  // comparador descartada / publicada
  $$('.ba-box input').forEach((i) => {
    const box = i.closest('.ba-box');
    const set = () => box.style.setProperty('--v', `${i.value}%`);
    i.addEventListener('input', set); set();
  });

  // demo de Mi Barra con los datos y la cobertura reales de Copeteo (ver barra.json)
  const demo = $('#demo');
  if (!demo) return;
  const chips = $('#chips'), res = $('#res'), nR = $('#n-ready'), nA = $('#n-almost'), status = $('#demo-status');
  let data, sel = 0, tab = 'ready';
  const START = ['ginebra', 'campari', 'vermut-rojo'];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const compute = () => {
    const ready = [], almost = [];
    if (sel) for (const [n, s, m, x] of data.c) {
      let miss = 0, used = 0, what = '';
      for (const v of m) {
        if (v === -1 || (v & sel)) used++;
        else { miss++; what = v ? data.staples[31 - Math.clz32(v & -v)].n : x; }
      }
      if (!miss) ready.push({ n, s, used });
      else if (miss === 1 && used > 0) almost.push({ n, s, used, what });
    }
    const by = (a, b) => b.used - a.used || a.n.localeCompare(b.n, 'es');
    return { ready: ready.sort(by), almost: almost.sort(by) };
  };

  const render = () => {
    const { ready, almost } = compute();
    nR.textContent = ready.length; nA.textContent = almost.length;
    status.textContent = `${ready.length} cócteles listos para preparar y ${almost.length} a un paso`;
    const list = tab === 'ready' ? ready : almost;
    res.innerHTML = list.length
      ? list.slice(0, 8).map((c) => `<li><a href="https://copeteo.rodd.es/coctel/${encodeURIComponent(c.s)}" target="_blank" rel="noopener">${esc(c.n)}</a>${c.what ? `<small>te falta: ${esc(c.what)}</small>` : '<small>tienes todo</small>'}</li>`).join('')
        + (list.length > 8 ? `<li class="empty">y ${list.length - 8} más en la app</li>` : '')
      : `<li class="empty">${sel ? (tab === 'ready' ? 'Todavía nada listo. Mira «A un paso»: te dice qué te falta.' : 'Nada a un solo ingrediente con esta barra.') : 'Marca dos o tres ingredientes para empezar.'}</li>`;
  };

  const build = () => {
    chips.innerHTML = data.staples.map((s, k) => `<li><button type="button" class="chip" data-k="${k}" aria-pressed="${!!(sel & (1 << k))}"><img src="/assets/copeteo/barra/${s.id}.webp" width="120" height="120" alt="" loading="lazy" decoding="async">${esc(s.n)}</button></li>`).join('');
    render();
  };

  chips.addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    sel ^= 1 << +b.dataset.k;
    b.setAttribute('aria-pressed', !!(sel & (1 << +b.dataset.k)));
    render();
  });
  $$('.tabs button', demo).forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    $$('.tabs button', demo).forEach((x) => x.setAttribute('aria-pressed', x === b));
    render();
  }));
  $('#demo-reset').addEventListener('click', () => { sel = 0; $$('.chip', chips).forEach((c) => c.setAttribute('aria-pressed', 'false')); render(); });

  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    fetch('/assets/copeteo/barra.json').then((r) => r.json()).then((d) => {
      data = d;
      START.forEach((id) => { const k = d.staples.findIndex((s) => s.id === id); if (k >= 0) sel |= 1 << k; });
      build();
    }).catch(() => { chips.innerHTML = '<li class="mut" style="grid-column:1/-1">No se pudo cargar la demo. Pruébala en <a href="https://copeteo.rodd.es/mi-barra">copeteo.rodd.es/mi-barra</a>.</li>'; });
  }, { rootMargin: '400px 0px' }).observe(demo);
})();
