// Caso Chimpom: entradas al bajar, barras que crecen, caras de jefe que cambian, antes/ahora con deslizador,
// un taller jugable (mini mesa que enseña las reglas paso a paso) y compartir.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // progreso de lectura
  const prog = $('.prog');
  if (prog) {
    let q = 0;
    const set = () => { q = 0; const h = document.documentElement; prog.style.setProperty('--p', (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)).toFixed(4)); };
    addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(set); }, { passive: true }); set();
  }

  // lo que entra al bajar recibe .on una sola vez
  const once = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('on'); once.unobserve(e.target); }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv, .bars, .mundos, .jefes').forEach((el) => calm ? el.classList.add('on') : once.observe(el));
  $$('.mundos li, .jefes li').forEach((li, i) => li.style.setProperty('--i', i % 16));

  // cifras que cuentan hasta su valor
  $$('[data-count]').forEach((el) => {
    const to = +el.dataset.count, suf = el.dataset.suf || '', fmt = (v) => v.toLocaleString('es-ES') + suf;
    if (calm) { el.textContent = fmt(to); return; }
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = fmt(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0.6 }).observe(el);
  });

  // caras de jefe: 7 en una tira; avanzan solas mientras se ven
  const FASES = ['Calma', 'Carga', 'Ataca', 'Golpe', 'Atontado', 'Burla', 'Furia'];
  $$('.cara').forEach((c) => {
    const i = $('i', c), out = $('output', c); let n = 0, t = 0;
    const show = () => { const w = i.clientWidth; i.style.backgroundPosition = `${-n * w}px 0`; out.textContent = FASES[n]; };
    const go = () => { n = (n + 1) % 7; show(); };
    show();
    if (calm) return;
    new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = setInterval(go, 1100); }, { threshold: 0.4 }).observe(c);
    addEventListener('resize', show);
  });

  // antes / ahora: un rango invisible mueve la línea
  $$('.cmp').forEach((c) => { const r = $('input', c); const set = () => c.style.setProperty('--x', r.value + '%'); r.addEventListener('input', set); set(); });

  // ---------- Taller: una mini mesa con las reglas de verdad, simplificadas ----------
  const cv = $('#mini-cv');
  if (cv) {
    const W = 400, H = 540, R = 7, G = 520, ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const CX = 200, CY = 46, TOPE = Math.PI * 0.46;
    const hudS = $('#mini-score'), hudB = $('#mini-balls'), hudM = $('#mini-msg'), btn = $('.mini-play');
    const lecc = $$('.lecc li');
    const hecho = (k) => { const li = lecc[k]; if (!li || li.classList.contains('hecha')) return; li.classList.add('hecha'); const sig = lecc.find((l) => !l.classList.contains('hecha')); lecc.forEach((l) => l.classList.toggle('ahora', l === sig)); };
    const mult = (f) => f >= 0.88 ? 8 : f >= 0.7 ? 6 : f >= 0.5 ? 4 : f >= 0.28 ? 2 : 1;   // la misma escalera que el juego
    let pegs, ball, ang = 0.35, balls, score, tiro, fase, demo = !calm, run = false, last = 0, seen = false, shots = 0, msg = '', msgT = 0, tambor = { x: 200, v: 70 }, fin = 0, autoT = 0;

    const monta = () => {
      pegs = [];
      for (let r = 0; r < 7; r++) {
        const n = r % 2 ? 8 : 9, off = r % 2 ? 22 : 0;
        for (let c = 0; c < n; c++) pegs.push({ x: 40 + off + c * 40 + (r === 3 ? Math.sin(c) * 6 : 0), y: 130 + r * 44, t: 'n', on: false, gone: false });
      }
      // 12 vinilos y una estrella repartidos sin azar puro: uno por zona
      const idx = [2, 6, 10, 14, 19, 23, 27, 31, 36, 40, 47, 52];
      idx.forEach((i) => { if (pegs[i]) pegs[i].t = 'v'; });
      pegs[33].t = 'e';
      balls = 7; score = 0; fase = 'apunta'; fin = 0; tiro = null; ball = null; msg = '';
    };
    const vinilos = () => pegs.filter((p) => p.t === 'v');
    const frac = () => { const v = vinilos(); return v.filter((p) => p.on || p.gone).length / v.length; };
    const say = (t, s = 1.6) => { msg = t; msgT = s; };

    const lanzar = () => {
      if (fase !== 'apunta' || balls <= 0) return;
      balls--; shots++; fase = 'vuela'; tiro = { pts: 0, n: 0 };
      ball = { x: CX + Math.sin(ang) * 30, y: CY + Math.cos(ang) * 30, vx: Math.sin(ang) * 330, vy: Math.cos(ang) * 330 };
      if (!demo) hecho(1);
    };
    // colisión con una clavija circular
    const choca = (b, p, pr) => {
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), m = R + pr;
      if (d >= m || d === 0) return false;
      const nx = dx / d, ny = dy / d; b.x = p.x + nx * m; b.y = p.y + ny * m;
      const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.72 * vn * nx; b.vy -= 1.72 * vn * ny; }
      return true;
    };
    const paso = (b, dt, real) => {
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 14 + R) { b.x = 14 + R; b.vx = Math.abs(b.vx) * 0.8; }
      if (b.x > W - 14 - R) { b.x = W - 14 - R; b.vx = -Math.abs(b.vx) * 0.8; }
      for (const p of pegs) {
        if (p.gone) continue;
        if (choca(b, p, p.t === 'e' ? 10 : 8)) {
          if (!real) return true;
          if (!p.on) {
            p.on = true; tiro.n++;
            const val = p.t === 'v' ? 100 : p.t === 'e' ? 400 : 10;
            tiro.pts += val;
            if (p.t === 'v' && !demo) hecho(2);
            if (p.t === 'e') say('Estrella: 400');
          }
        }
      }
      return false;
    };
    // la guía: dónde choca primero (como en las 5 primeras etapas del juego)
    const guia = () => {
      const b = { x: CX + Math.sin(ang) * 30, y: CY + Math.cos(ang) * 30, vx: Math.sin(ang) * 330, vy: Math.cos(ang) * 330 }, pts = [];
      for (let i = 0; i < 240; i++) { const hit = paso(b, 1 / 120, false); if (i % 5 === 0) pts.push([b.x, b.y]); if (hit || b.y > H) break; }
      return pts;
    };
    const acabaTiro = () => {
      const m = mult(frac());
      const ganado = tiro.pts * m * Math.max(1, tiro.n);
      score += ganado;
      if (tiro.n) say(`${tiro.n} clavijas × ${tiro.pts} × ${m} = ${ganado.toLocaleString('es-ES')}`, 2.2);
      pegs.forEach((p) => { if (p.on) p.gone = true; });
      if (m >= 2 && !demo) hecho(3);
      ball = null; tiro = null;
      if (vinilos().every((p) => p.gone)) { const extra = balls * 12000; score += extra; fase = 'gana'; say(`¡Mesa limpia! +${extra.toLocaleString('es-ES')} por bolas sobrantes`, 4); if (!demo) hecho(5); fin = 3.5; return; }
      if (balls <= 0) { fase = 'pierde'; say('Sin bolas. En el juego, aquí pierdes una vida', 4); fin = 3.5; return; }
      fase = 'apunta';
    };
    const step = (dt) => {
      tambor.x += tambor.v * dt; if (tambor.x < 60 || tambor.x > W - 60) { tambor.v *= -1; tambor.x = Math.max(60, Math.min(W - 60, tambor.x)); }
      if (fase !== 'vuela' || !ball) return;
      paso(ball, dt, true);
      if (ball.y > H - 34 && ball.y < H - 18 && Math.abs(ball.x - tambor.x) < 34 && ball.vy > 0) { balls++; say('¡Al tambor! Te devuelve la bola'); if (!demo) hecho(4); acabaTiro(); return; }
      if (ball.y > H + 10) acabaTiro();
    };

    const C = { noche: '#0d0a1c', crema: '#fff4e2', mag: '#ff5cad', vio: '#b48cff', oro: '#ffc36b', nar: '#ff8a2b' };
    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#22154a'); g.addColorStop(1, '#0b0716');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // rayos de escenario
      ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = C.vio;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(200, 0); ctx.lineTo(-100 + i * 120, H); ctx.lineTo(-60 + i * 120, H); ctx.fill(); }
      ctx.restore();
      // guía de los 3 primeros tiros
      if (fase === 'apunta' && shots < 3) { ctx.fillStyle = 'rgba(255,244,226,.9)'; guia().forEach(([x, y], i) => { if (i % 2) return; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }); }
      // clavijas
      for (const p of pegs) {
        if (p.gone) continue;
        ctx.save(); ctx.translate(p.x, p.y);
        if (p.on) { ctx.shadowColor = p.t === 'v' ? C.mag : C.oro; ctx.shadowBlur = 16; }
        if (p.t === 'v') { // vinilo: anillos magenta
          ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, 7); ctx.fillStyle = p.on ? '#ffd1ea' : C.mag; ctx.fill(); ctx.shadowBlur = 0;
          ctx.beginPath(); ctx.arc(0, 0, 5.6, 0, 7); ctx.fillStyle = '#120a10'; ctx.fill();
          ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, 7); ctx.fillStyle = p.on ? '#ffd1ea' : C.mag; ctx.fill();
          ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 7); ctx.fillStyle = '#120a10'; ctx.fill();
        } else if (p.t === 'e') { // estrella crema
          ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 11, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.closePath(); ctx.fillStyle = p.on ? '#fff' : '#f6e7c8'; ctx.fill();
        } else { // tachuela neutra
          const rg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 8); rg.addColorStop(0, p.on ? '#fff6d0' : '#d9d4e6'); rg.addColorStop(1, p.on ? C.oro : '#4b4566');
          ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, 7); ctx.fillStyle = rg; ctx.fill();
        }
        ctx.restore();
      }
      // tambor
      ctx.save(); ctx.translate(tambor.x, H - 24);
      ctx.fillStyle = '#3b1d5c'; ctx.fillRect(-34, -4, 68, 22); ctx.fillStyle = C.oro; ctx.fillRect(-36, -8, 72, 6);
      ctx.fillStyle = 'rgba(255,195,107,.35)'; ctx.fillRect(-30, 2, 60, 2);
      ctx.restore();
      // lanzador
      ctx.save(); ctx.translate(CX, CY); ctx.rotate(-ang);
      ctx.fillStyle = '#2b1450'; ctx.fillRect(-9, 0, 18, 34); ctx.fillStyle = C.oro; ctx.fillRect(-9, 28, 18, 6);
      ctx.restore();
      ctx.beginPath(); ctx.arc(CX, CY, 20, 0, 7); const lg = ctx.createRadialGradient(CX - 5, CY - 6, 2, CX, CY, 20); lg.addColorStop(0, '#ffe3f4'); lg.addColorStop(0.5, '#d61fd0'); lg.addColorStop(1, '#3b1d5c'); ctx.fillStyle = lg; ctx.fill();
      ctx.beginPath(); ctx.arc(CX, CY, 6, 0, 7); ctx.fillStyle = '#ffd76a'; ctx.fill();
      // bola
      if (ball) { const bg = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, R); bg.addColorStop(0, '#fff'); bg.addColorStop(0.45, '#c9d2df'); bg.addColorStop(1, '#3b4557'); ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, 7); ctx.fillStyle = bg; ctx.fill(); }
      // mensaje y multiplicador
      ctx.font = '400 15px Dela, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = C.oro; ctx.fillText('×' + mult(frac()), W - 16, 30);
      if (msg) { ctx.font = '600 14px Onest, sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(msg).width + 24; ctx.fillStyle = 'rgba(10,7,20,.88)'; ctx.fillRect(200 - w / 2, 92, w, 26); ctx.fillStyle = C.crema; ctx.fillText(msg, 200, 110); }
    };
    const hud = () => {
      hudS.textContent = score.toLocaleString('es-ES');
      const quedan = vinilos().filter((p) => !p.gone).length;
      hudM.textContent = `${quedan} vinilos`;
      hudB.textContent = demo ? 'Modo demo' : `${balls} bolas`;
    };
    // el demo apunta solo: prueba ángulos con la propia física y tira el que más vinilos toca
    const piensa = () => {
      let mejor = -1, a0 = 0;
      for (let i = 0; i < 18; i++) {
        const a = (-1 + 2 * (i + Math.random()) / 18) * TOPE, b = { x: CX + Math.sin(a) * 30, y: CY + Math.cos(a) * 30, vx: Math.sin(a) * 330, vy: Math.cos(a) * 330 }; let v = 0;
        const vistos = new Set();
        for (let s = 0; s < 900 && b.y < H; s++) { b.vy += G / 120; b.x += b.vx / 120; b.y += b.vy / 120; if (b.x < 21 || b.x > W - 21) b.vx *= -0.8; for (const p of pegs) { if (p.gone || vistos.has(p)) continue; if (choca(b, p, 8)) { vistos.add(p); v += p.t === 'v' ? 10 : 1; } } }
        if (v > mejor) { mejor = v; a0 = a; }
      }
      return a0;
    };
    const loop = (t) => {
      if (!run) return;
      const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
      for (let i = 0; i < 4; i++) step(dt / 4);
      if (msgT > 0) { msgT -= dt; if (msgT <= 0) msg = ''; }
      if (fin > 0) { fin -= dt; if (fin <= 0) { if (demo) { monta(); shots = 0; } else over(); } }
      if (demo && fase === 'apunta') { autoT -= dt; if (autoT <= 0) { const objetivo = piensa(); ang += (objetivo - ang); autoT = 1.3; setTimeout(() => { if (demo && fase === 'apunta') lanzar(); }, 650); } }
      draw(); hud(); requestAnimationFrame(loop);
    };
    const over = () => { run = false; btn.hidden = false; btn.querySelector('span').textContent = 'Otra partida'; draw(); hud(); };
    const start = () => { if (run) return; run = true; last = performance.now(); requestAnimationFrame(loop); };
    const stop = () => { run = false; };
    monta(); draw(); hud();
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; (seen && !document.hidden && btn.hidden) ? start() : stop(); }, { threshold: 0.25 }).observe(cv);
    document.addEventListener('visibilitychange', () => { (document.hidden || !seen) ? stop() : btn.hidden && start(); });
    const play = () => { demo = false; shots = 0; monta(); btn.hidden = true; lecc.forEach((l, i) => l.classList.toggle('ahora', i === 0 && !l.classList.contains('hecha'))); start(); cv.focus({ preventScroll: true }); };
    btn.addEventListener('click', play);
    const apunta = (e) => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      ang = Math.max(-TOPE, Math.min(TOPE, Math.atan2(x - CX, Math.max(8, y - CY))));
    };
    let toque = null;
    cv.addEventListener('pointermove', (e) => { if (demo || e.pointerType !== 'mouse') return; apunta(e); hecho(0); });
    cv.addEventListener('pointerdown', (e) => { if (demo) { play(); return; } toque = e.pointerId; apunta(e); hecho(0); });
    cv.addEventListener('pointerup', (e) => { if (toque !== e.pointerId) return; toque = null; apunta(e); lanzar(); });
    cv.addEventListener('pointercancel', () => { toque = null; });   // el dedo se convirtió en scroll
    cv.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); if (demo) play(); ang = Math.max(-TOPE, Math.min(TOPE, ang + (e.code === 'ArrowLeft' ? 1 : -1) * (e.shiftKey ? 0.006 : 0.03))); hecho(0); }
      else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (demo) { play(); return; } lanzar(); }
    });
    if (calm) { btn.hidden = false; }
  }

  // compartir
  const url = 'https://rodrigonegrete.es/chimpom/';
  const title = 'Chimpom | Caso de estudio: un juego de clavijas con 151 etapas para el navegador';
  const status = $('.copied');
  const say = (t) => { if (status) { status.textContent = t; setTimeout(() => { status.textContent = ''; }, 3000); } };
  const copy = async () => { try { await navigator.clipboard.writeText(url); say('Enlace copiado ✓'); } catch { prompt('Copia el enlace:', url); } };
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title, text: 'Así se hizo Chimpom: 151 etapas, 15 mundos y 16 jefes en el navegador.', url }); } catch {} return; }
    await copy();
    $('#compartir')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copy));
})();
