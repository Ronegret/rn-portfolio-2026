// Caso ISA: revelado al hacer scroll, vídeos solo a la vista y pétalos de loto que responden al cursor (eco de isa.rodd.es).
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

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
  const hv = $('.hero-v');
  if (hv && calm) { hv.removeAttribute('autoplay'); hv.pause(); }

  // pétalos: caen, giran alrededor del cursor y estallan al hacer clic
  const cv = $('.petals'), hero = $('.hero');
  if (!cv || calm) return;
  const ctx = cv.getContext('2d');
  let w, h, dpr, run = false, raf, mx = -999, my = -999;
  const mk = (x, y, burst) => ({
    x: x ?? Math.random(), y: y ?? Math.random() * -0.2, s: 5 + Math.random() * 7,
    vx: burst ? (Math.random() - 0.5) * 0.012 : 0, vy: burst ? -Math.random() * 0.01 : 0.0008 + Math.random() * 0.0012,
    a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.04, glow: 0, c: Math.random() < 0.6 ? '#F472B6' : '#D8B4FE', life: burst ? 1 : -1,
  });
  let P = Array.from({ length: 46 }, () => { const p = mk(); p.y = Math.random(); return p; });
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const petal = (s) => { ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.7, -s * 0.4, s * 0.5, s * 0.6, 0, s); ctx.bezierCurveTo(-s * 0.5, s * 0.6, -s * 0.7, -s * 0.4, 0, -s); ctx.fill(); };
  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of P) {
      const dx = p.x * w - mx, dy = p.y * h - my, d = Math.hypot(dx, dy);
      if (d < 140) { const f = (1 - d / 140) * 0.004; p.vx += (-dy / d) * f + (dx / d) * f * 0.6; p.vy += (dx / d) * f * 0.6; p.glow = Math.min(1, p.glow + 0.08); p.va += 0.002; }
      else p.glow *= 0.94;
      p.vx *= 0.96; p.x += p.vx + Math.sin(p.a) * 0.0006; p.y += p.vy + (p.life > 0 ? 0.0012 : 0); p.a += p.va; p.va *= 0.995;
      if (p.life > 0) p.life -= 0.008;
      ctx.save(); ctx.translate(p.x * w, p.y * h); ctx.rotate(p.a);
      ctx.globalAlpha = (p.life > 0 ? p.life : 0.75) * (0.55 + p.glow * 0.45); ctx.fillStyle = p.c;
      petal(p.s * (1 + p.glow * 0.25)); ctx.restore();
      if (p.y > 1.05 || p.x < -0.05 || p.x > 1.05) Object.assign(p, mk());
    }
    P = P.filter((p) => p.life === -1 || p.life > 0);
    if (run) raf = requestAnimationFrame(frame);
  };
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  hero.addEventListener('pointerdown', (e) => {
    const r = hero.getBoundingClientRect();
    for (let i = 0; i < 14; i++) P.push(mk((e.clientX - r.left) / w, (e.clientY - r.top) / h, true));
  });
  new IntersectionObserver(([e]) => {
    run = e.isIntersecting && !document.hidden;
    cancelAnimationFrame(raf); if (run) raf = requestAnimationFrame(frame);
  }).observe(hero);
})();
