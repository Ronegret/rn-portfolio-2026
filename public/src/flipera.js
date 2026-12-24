// Caso Flipera: entradas al bajar, barras y luces que se encienden, una mini mesa jugable, web en vivo al pulsar y compartir.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // progreso de lectura: la barra roja-dorada de arriba
  const prog = $('.prog');
  if (prog) {
    let q = 0;
    const set = () => { q = 0; const h = document.documentElement; prog.style.setProperty('--p', (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)).toFixed(4)); };
    addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(set); }, { passive: true }); set();
  }

  // todo lo que entra al bajar: .rv, abanico, barras, mesas y luces reciben .on una sola vez
  const once = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on'); once.unobserve(e.target);
  }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  $$('.rv, .abanico, .bars, .mesas').forEach((el) => calm ? el.classList.add('on') : once.observe(el));
  $$('.mesas li').forEach((li, i) => li.style.setProperty('--i', i));

  // lenguaje de luces: se encienden una tras otra mientras la sección se ve
  const luces = $('.luces');
  if (luces) {
    const ls = $$('.luz', luces); let t = 0, n = 1;
    const tick = () => { const k = n++ % (ls.length + 2); ls.forEach((l, i) => l.classList.toggle('on', i < k)); };
    new IntersectionObserver(([e]) => {
      luces.classList.toggle('vis', e.isIntersecting);
      clearInterval(t);
      if (!e.isIntersecting) return;
      if (calm) ls.forEach((l) => l.classList.add('on')); else { tick(); t = setInterval(tick, 900); }
    }, { threshold: 0.3 }).observe(luces);
  }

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

  // mini mesa: física 2D sencilla (no es el motor del juego), con modo demo hasta que juegas
  const cv = $('#mini-cv');
  if (cv) {
    const W = 380, H = 560, R = 9, G = 980, ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const C = { gold: '#ffc23d', cream: '#fbf4e6', cyan: '#35c8ff', green: '#3dff86', violet: '#b77bff', red: '#ff4d5e' };
    const walls = [[20, 90, 20, 400], [360, 90, 360, 400], [20, 90, 90, 20], [90, 20, 290, 20], [290, 20, 360, 90], [20, 400, 112, 486], [360, 400, 268, 486]];
    const slings = [[62, 345, 100, 420], [318, 345, 280, 420]];
    const bumpers = [{ x: 130, y: 170 }, { x: 250, y: 170 }, { x: 190, y: 255 }].map((b) => ({ ...b, r: 26, lit: 0 }));
    const lanes = [130, 190, 250].map((x) => ({ x, y: 62, on: false }));
    const fl = [{ px: 120, py: 492, s: 1, a: 0.5, up: false, tip: null }, { px: 260, py: 492, s: -1, a: 0.5, up: false, tip: null }];
    const L = 70, REST = 0.5, UP = -0.42;
    let ball, score = 0, balls = 3, demo = !calm, playing = false, run = false, last = 0, flash = 0, wait = 0, msg = '';
    const hudS = $('#mini-score'), hudB = $('#mini-balls'), hudM = $('#mini-msg'), btn = $('.mini-play');
    const reset = () => { ball = { x: 330 - Math.random() * 40, y: 70, vx: -140 - Math.random() * 120, vy: 40 }; };
    const hud = () => { hudS.textContent = score.toLocaleString('es-ES'); hudB.textContent = demo ? 'Modo demo' : `Bola ${Math.min(3, 4 - balls)} de 3`; hudM.textContent = msg; };
    const tipOf = (f) => [f.px + f.s * L * Math.cos(f.a), f.py + L * Math.sin(f.a)];
    fl.forEach((f) => { f.tip = tipOf(f); });

    // choque con un segmento que puede moverse (va = velocidad del extremo a, vb del b)
    const seg = (ax, ay, bx, by, rest, boost, vax = 0, vay = 0, vbx = 0, vby = 0) => {
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      const t = Math.max(0, Math.min(1, ((ball.x - ax) * dx + (ball.y - ay) * dy) / l2));
      const cx = ax + dx * t, cy = ay + dy * t, ex = ball.x - cx, ey = ball.y - cy, d = Math.hypot(ex, ey);
      if (d >= R || d === 0) return false;
      const nx = ex / d, ny = ey / d, sx = vax + (vbx - vax) * t, sy = vay + (vby - vay) * t;
      ball.x = cx + nx * R; ball.y = cy + ny * R;
      let rx = ball.vx - sx, ry = ball.vy - sy; const vn = rx * nx + ry * ny;
      if (vn < 0) { rx -= (1 + rest) * vn * nx; ry -= (1 + rest) * vn * ny; ball.vx = rx + sx + nx * boost; ball.vy = ry + sy + ny * boost; }
      return true;
    };
    const step = (dt) => {
      fl.forEach((f) => {
        const target = f.up ? UP : REST, sp = 22 * dt;
        f.a += Math.max(-sp, Math.min(sp, target - f.a));
        const old = f.tip; f.tip = tipOf(f); f.v = [(f.tip[0] - old[0]) / dt, (f.tip[1] - old[1]) / dt];
      });
      if (wait > 0) { wait -= dt; if (wait <= 0) { if (balls > 0) reset(); else over(); } return; }
      ball.vy += G * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      walls.forEach((w) => seg(...w, 0.45, 0));
      slings.forEach((w) => { if (seg(...w, 0.6, 260)) { score += 50; flash = 0.12; } });
      fl.forEach((f) => seg(f.px, f.py, f.tip[0], f.tip[1], 0.25, 0, 0, 0, f.v[0], f.v[1]));
      bumpers.forEach((b) => {
        const ex = ball.x - b.x, ey = ball.y - b.y, d = Math.hypot(ex, ey);
        if (d < b.r + R && d > 0) {
          const nx = ex / d, ny = ey / d; ball.x = b.x + nx * (b.r + R); ball.y = b.y + ny * (b.r + R);
          const vn = ball.vx * nx + ball.vy * ny; ball.vx -= 2 * vn * nx; ball.vy -= 2 * vn * ny; ball.vx += nx * 320; ball.vy += ny * 320;
          b.lit = 0.35; score += 100;
        }
      });
      lanes.forEach((l) => { if (!l.on && Math.abs(ball.x - l.x) < 14 && Math.abs(ball.y - l.y) < 16) { l.on = true; score += 500; if (lanes.every((k) => k.on)) { score += 5000; msg = 'Calles completas: +5.000'; flash = 0.6; setTimeout(() => { lanes.forEach((k) => { k.on = false; }); msg = ''; }, 1400); } } });
      const v = Math.hypot(ball.vx, ball.vy); if (v > 1500) { ball.vx *= 1500 / v; ball.vy *= 1500 / v; }
      if (ball.y > H + 20) { if (!demo) balls--; wait = 0.9; msg = demo ? '' : balls > 0 ? 'Bola perdida' : ''; }
      if (demo) { // el modo demo golpea cuando la bola baja hacia un flipper
        fl.forEach((f) => { const near = ball.vy > 0 && ball.y > 420 && ball.y < 500 && (f.s > 0 ? ball.x < 195 : ball.x > 185); f.up = near; });
      }
    };
    const over = () => { playing = false; msg = `Fin: ${score.toLocaleString('es-ES')} puntos`; btn.hidden = false; btn.querySelector('span').textContent = 'Otra partida'; demo = false; hud(); };
    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a4e'); g.addColorStop(1, '#0d0a16');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1;
      for (let y = 40; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(360, y); ctx.stroke(); }
      if (flash > 0) { ctx.fillStyle = `rgba(183,123,255,${flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#c9c2da'; ctx.lineWidth = 5; walls.forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
      ctx.strokeStyle = C.red; ctx.lineWidth = 7; slings.forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
      lanes.forEach((l) => { ctx.beginPath(); ctx.arc(l.x, l.y, 9, 0, 7); ctx.fillStyle = l.on ? C.cream : 'rgba(251,244,230,.18)'; ctx.shadowColor = C.cream; ctx.shadowBlur = l.on ? 16 : 0; ctx.fill(); ctx.shadowBlur = 0; });
      bumpers.forEach((b) => {
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fillStyle = b.lit > 0 ? C.gold : '#5b3a8a'; ctx.shadowColor = C.gold; ctx.shadowBlur = b.lit > 0 ? 30 : 0; ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 4; ctx.strokeStyle = C.cream; ctx.stroke();
        ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, 7); ctx.fillStyle = C.cyan; ctx.fill();
      });
      fl.forEach((f) => { ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(f.px, f.py); ctx.lineTo(f.tip[0], f.tip[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(f.px, f.py, 5, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); });
      if (wait <= 0) {
        const bg = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, R);
        bg.addColorStop(0, '#fff'); bg.addColorStop(0.4, '#c9d2df'); bg.addColorStop(1, '#3b4557');
        ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, 7); ctx.fillStyle = bg; ctx.fill();
      }
    };
    const loop = (t) => {
      if (!run) return;
      const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
      for (let i = 0; i < 6; i++) step(dt / 6);
      bumpers.forEach((b) => { b.lit = Math.max(0, b.lit - dt); }); flash = Math.max(0, flash - dt);
      draw(); hud(); requestAnimationFrame(loop);
    };
    const start = () => { if (run) return; run = true; last = performance.now(); requestAnimationFrame(loop); };
    const stop = () => { run = false; };
    reset(); draw(); hud();
    // solo se mueve mientras se ve en pantalla y la pestaña está delante
    let seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; (seen && (demo || playing) && !document.hidden) ? start() : stop(); }, { threshold: 0.25 }).observe(cv);
    document.addEventListener('visibilitychange', () => { (document.hidden || !seen) ? stop() : (demo || playing) && start(); });
    const play = () => { demo = false; playing = true; score = 0; balls = 3; msg = ''; lanes.forEach((l) => { l.on = false; }); reset(); btn.hidden = true; start(); };
    btn.addEventListener('click', play);
    const press = (i, on) => { if (!playing) { if (on && demo) play(); else return; } fl[i].up = on; };
    const keyOf = (e) => (['ArrowLeft', 'KeyZ'].includes(e.code) ? 0 : ['ArrowRight', 'KeyM', 'Slash'].includes(e.code) ? 1 : -1);
    // las teclas solo mueven los flippers cuando la mesa se ve, para no robar el scroll
    addEventListener('keydown', (e) => { const i = keyOf(e); if (i < 0 || !seen) return; e.preventDefault(); press(i, true); });
    addEventListener('keyup', (e) => { const i = keyOf(e); if (i >= 0 && playing) fl[i].up = false; });
    const side = (e) => (e.clientX - cv.getBoundingClientRect().left < cv.clientWidth / 2 ? 0 : 1);
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); cv._s = side(e); press(cv._s, true); });
    const up = () => { if (cv._s != null && playing) fl[cv._s].up = false; cv._s = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);   // pointercancel llega cuando el dedo se convierte en scroll
    if (calm) { btn.hidden = false; }
  }

  // web en vivo: el juego solo se carga cuando se pide
  const live = $('[data-live]');
  live?.querySelector('.live-go')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://flipera.rodd.es/'; f.title = 'Flipera en vivo'; f.allow = 'autoplay; fullscreen; gamepad'; f.loading = 'eager';
    live.replaceChildren(f);
  });

  // compartir: menú nativo del móvil si existe; si no, copia el enlace y baja a los botones
  const url = 'https://rodrigonegrete.es/flipera/';
  const title = 'Flipera | Caso de estudio: un salón de pinball 3D para el navegador';
  const status = $('.copied');
  const say = (t) => { if (status) { status.textContent = t; setTimeout(() => { status.textContent = ''; }, 3000); } };
  const copy = async () => { try { await navigator.clipboard.writeText(url); say('Enlace copiado ✓'); } catch { prompt('Copia el enlace:', url); } };
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title, text: 'Así se hizo Flipera: 24 mesas de pinball 3D en el navegador.', url }); } catch {} return; }
    await copy();
    $('#compartir')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copy));
})();
