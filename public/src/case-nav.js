/* Menú del portfolio en todos los casos de estudio: la misma barra que la portada (Sobre mí, Stack, Proyectos, Lab,
   Trayectoria, Contacto y Hablemos), fija arriba. Baja la página y las barras propias de cada caso la altura de la barra,
   para que nada quede tapado. En móvil, logo + botón «Menú» que abre la lista. */
(() => {
  const d = document, root = d.documentElement;
  if (d.querySelector('.pnav') || window.top !== window) return;   // una sola vez, y nunca dentro de un iframe
  const T = {
    es: { menu: 'Menú', close: 'Cerrar', aria: 'Menú del portfolio', home: 'Ir a la portada del portfolio', cta: 'Hablemos →', l: ['Sobre mí', 'Stack', 'Proyectos', 'Lab', 'Trayectoria', 'Contacto'] },
    ca: { menu: 'Menú', close: 'Tancar', aria: 'Menú del portfolio', home: 'Anar a la portada del portfolio', cta: 'Parlem →', l: ['Sobre mi', 'Stack', 'Projectes', 'Lab', 'Trajectòria', 'Contacte'] },
    en: { menu: 'Menu', close: 'Close', aria: 'Portfolio menu', home: 'Go to the portfolio home page', cta: "Let's talk →", l: ['About', 'Stack', 'Projects', 'Lab', 'Career', 'Contact'] },
  };
  const L = T[(root.lang || 'es').slice(0, 2)] || T.es;
  const IDS = ['sobre-mi', 'stack', 'proyectos', 'laboratorio', 'trayectoria', 'contacto'];
  const links = IDS.map((id, i) => `<li><a href="/#${id}"${id === 'proyectos' ? ' aria-current="page"' : ''}>${L.l[i]}</a></li>`).join('');
  const nav = d.createElement('nav');
  nav.className = 'pnav';
  nav.setAttribute('aria-label', L.aria);
  nav.innerHTML = `<a class="pnav-logo" href="/" aria-label="${L.home}">Rodrigo Negrete<span class="pnav-dot" aria-hidden="true"></span></a>
    <ul class="pnav-links" id="pnav-links">${links}</ul>
    <a class="pnav-cta" href="/#contacto">${L.cta}</a>
    <button type="button" class="pnav-ham" aria-expanded="false" aria-controls="pnav-links">${L.menu}</button>`;
  // El enlace «Saltar al contenido» del caso sigue siendo lo primero al usar el teclado
  const f0 = d.body.firstElementChild;
  f0 && f0.matches('a[href^="#"]') ? f0.after(nav) : d.body.prepend(nav);
  root.classList.add('con-pnav');

  // Móvil: abrir y cerrar la lista (Escape, clic fuera o al elegir un enlace)
  const ham = nav.querySelector('.pnav-ham');
  const setOpen = (o) => { nav.classList.toggle('abierto', o); ham.setAttribute('aria-expanded', String(o)); ham.textContent = o ? L.close : L.menu; };
  ham.addEventListener('click', () => setOpen(!nav.classList.contains('abierto')));
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { setOpen(false); ham.focus(); } });
  d.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
  nav.querySelectorAll('.pnav-links a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

  // Las barras fijas o pegajosas del propio caso que estaban arriba del todo bajan la altura del menú
  const H = () => nav.offsetHeight;
  const bajadas = new Set();
  const baja = () => {
    const h = H();
    root.style.setProperty('--pnav-h', h + 'px');
    for (const el of d.querySelectorAll('body *')) {
      if (el === nav || nav.contains(el) || bajadas.has(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      const top = parseFloat(cs.top);
      if (cs.top === 'auto' || !(top >= -1 && top < 40)) continue;
      // Capas ocultas o a pantalla completa (ventanas, visores, fondos) se quedan como están: tapan el menú cuando se abren
      if (cs.display === 'none' || cs.visibility === 'hidden' || el.offsetHeight >= innerHeight - 2) continue;
      el.style.top = `calc(${top}px + var(--pnav-h))`;
      bajadas.add(el);
    }
  };
  // ---------- Pie del portfolio: el mismo en todos los casos ----------
  const FT = {
    es: { st: 'Disponible ahora · Barcelona · Remoto UE', role: 'AI Product Designer · UX/UI + Automatización IA', cta: 'Iniciar conversación', nav: 'Navegación', dest: 'Proyectos destacados', more: 'Más casos', con: 'Contacto', top: 'Volver arriba', home: 'Portada', rights: 'Diseñado y desarrollado por Rodrigo Negrete' },
    ca: { st: 'Disponible ara · Barcelona · Remot UE', role: 'AI Product Designer · UX/UI + Automatització IA', cta: 'Començar a parlar', nav: 'Navegació', dest: 'Projectes destacats', more: 'Més casos', con: 'Contacte', top: 'Tornar a dalt', home: 'Portada', rights: 'Dissenyat i desenvolupat per Rodrigo Negrete' },
    en: { st: 'Available now · Barcelona · Remote EU', role: 'AI Product Designer · UX/UI + AI Automation', cta: 'Start a conversation', nav: 'Navigation', dest: 'Featured projects', more: 'More case studies', con: 'Contact', top: 'Back to top', home: 'Home', rights: 'Designed and built by Rodrigo Negrete' },
  };
  const FL = FT[(root.lang || 'es').slice(0, 2)] || FT.es;
  const MAIL = 'mailto:rodrigo.negrete.aros@gmail.com';
  // Destacados en este orden: Capsule Corp, Events Planner, Invitoo. Después, otros casos (sin repetir el que se está leyendo)
  // Iconos de trazo (24×24), sin dependencias
  const P = {
    home: 'M3 11l9-7 9 7M5 10v10h14V10', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8',
    mail: 'M3 6h18v12H3zM3 7l9 7 9-7', in: 'M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM11 9h4v2a4 4 0 0 1 7 3v6h-4v-6a2 2 0 0 0-4 0v6h-3z', gh: 'M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-1-2.5c3 0 6-1.5 6-6a5 5 0 0 0-1.5-3.5 4.5 4.5 0 0 0-.1-3.5s-1.2-.4-3.9 1.4a13 13 0 0 0-7 0C6.8 1.6 5.6 2 5.6 2a4.5 4.5 0 0 0-.1 3.5A5 5 0 0 0 4 9c0 4.5 3 6 6 6a3 3 0 0 0-1 2.5V21',
    orb: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.5-2.5 1.5.6-2.8L8 10.9l2.8-.3z', ring: 'M8 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM16 19a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', env: 'M4 5h16v14H4zM4 6l8 6 8-6M9 15h6',
    doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6', up: 'M12 19V5M6 11l6-6 6 6', ext: 'M7 17L17 7M9 7h8v8',
  };
  const ic = (k) => `<svg class="pfoot-i" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${P[k]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const lg = (root.lang || 'es').slice(0, 2);
  const T3 = (es, ca, en) => ({ es, ca, en })[lg] || es;
  // Destacados en este orden: Capsule Corp, Events Planner, Invitoo
  const DEST = [
    ['Capsule Corp', 'https://db.rodrigonegrete.es/', 'orb', T3('Mi CV convertido en juego', 'El meu CV convertit en joc', 'My CV turned into a game'), '#ff9b2f', true],
    ['Events Planner', '/aem/', 'ring', T3('Sistema operativo para bodas', 'Sistema operatiu per a casaments', 'An operating system for weddings'), '#c9a96a'],
    ['Invitoo', '/invitoo/', 'env', T3('Invitaciones digitales con IA', 'Invitacions digitals amb IA', 'AI digital invitations'), '#ff5cad'],
  ];
  const MAS = [['Chimpom', '/chimpom/'], ['Flipera', '/flipera/'], ['Mariani Tasty’s', '/mariani/'], ['Copeteo', '/copeteo/'], ['ISA', '/isa/'], ['Casa Trío', '/casa-trio/']];
  const here = location.pathname.replace(/index\.html$/, '');
  const cur = (u) => (u === here ? ' aria-current="page"' : '');
  const NAVI = ['user', 'layers', 'grid', 'flask', 'route', 'mail'];
  const CON = [['Email', MAIL, 'mail', T3('Escríbeme', 'Escriu-me', 'Write to me')], ['LinkedIn', 'https://linkedin.com/in/rodrigonegretearos', 'in', 'rodrigonegretearos', true], ['GitHub', 'https://github.com/Ronegret', 'gh', 'Ronegret', true]];
  const nw = (e) => (e ? ' target="_blank" rel="noopener"' : '');
  const foot = d.createElement('footer');
  foot.className = 'pfoot';
  foot.innerHTML = `<div class="pfoot-in">
    <div class="pfoot-top">
      <div><p class="pfoot-st"><span aria-hidden="true"></span>${FL.st}</p>
        <p class="pfoot-name">Rodrigo <b>Negrete</b><i aria-hidden="true"></i></p>
        <p class="pfoot-role">${FL.role}</p></div>
      <a class="pfoot-cta" href="${MAIL}">${ic('mail')}${FL.cta}</a>
    </div>
    <div class="pfoot-cols">
      <nav aria-label="${FL.nav}"><p class="pfoot-h">${FL.nav}</p><ul class="pfoot-l"><li><a href="/">${ic('home')}${FL.home}</a></li>${IDS.map((id, i) => `<li><a href="/#${id}">${ic(NAVI[i])}${L.l[i]}</a></li>`).join('')}</ul></nav>
      <div><p class="pfoot-h">${FL.dest}</p><ul class="pfoot-cards">${DEST.map(([t, u, k, sub, col, e]) => `<li><a href="${u}"${nw(e)}${cur(u)} style="--c:${col}"><span class="pfoot-ico">${ic(k)}</span><span><b>${t}</b><small>${sub}</small></span>${ic('ext')}</a></li>`).join('')}</ul></div>
      <div><p class="pfoot-h">${FL.more}</p><ul class="pfoot-l">${MAS.filter(([, u]) => u !== here).slice(0, 5).map(([t, u]) => `<li><a href="${u}">${ic('doc')}${t}</a></li>`).join('')}</ul></div>
      <div><p class="pfoot-h">${FL.con}</p><ul class="pfoot-con">${CON.map(([t, u, k, sub, e]) => `<li><a href="${u}"${nw(e)}><span class="pfoot-ico">${ic(k)}</span><span><b>${t}</b><small>${sub}</small></span></a></li>`).join('')}</ul></div>
    </div>
    <div class="pfoot-bot"><span>© ${new Date().getFullYear()} · ${FL.rights}</span>
      <span class="pfoot-soc">${CON.map(([t, u, k, , e]) => `<a href="${u}"${nw(e)} aria-label="${t}" title="${t}">${ic(k)}</a>`).join('')}<a href="#" class="pfoot-up" data-arriba>${FL.top}${ic('up')}</a></span></div>
  </div>`;
  d.body.append(foot);
  // Si el caso deja hueco abajo para su propia barra fija, el pie lo cubre con su fondo
  const pb = parseFloat(getComputedStyle(d.body).paddingBottom) || 0;
  if (pb) { foot.style.marginBottom = -pb + 'px'; foot.style.paddingBottom = pb + 'px'; }

  // ---------- Botón para volver arriba: aparece al bajar, con un anillo que marca cuánto se ha leído ----------
  const up = d.createElement('button');
  up.type = 'button'; up.className = 'parriba'; up.setAttribute('aria-label', FL.top); up.title = FL.top;
  up.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  d.body.append(up);
  // Al subir, el foco va al título del caso (no al logo, que saca a la portada con un Enter de más)
  const subir = (e) => { e?.preventDefault(); const rm = matchMedia('(prefers-reduced-motion: reduce)').matches; scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
    const t = d.querySelector('main h1, h1') || nav.querySelector('.pnav-logo'); if (!t.hasAttribute('tabindex') && !t.matches('a,button')) t.tabIndex = -1; t.focus({ preventScroll: true }); };
  up.addEventListener('click', subir); foot.querySelector('[data-arriba]').addEventListener('click', subir);
  // Copeteo ya marca la lectura con su copa: ahí el botón va sin anillo
  up.classList.toggle('sin-anillo', here === '/copeteo/');
  // Si en la esquina ya hay otro botón fijo del caso (índice, chat, barra), el de subir se coloca encima
  const sitio = () => {
    let b = 20;
    for (const el of d.querySelectorAll('body *')) {
      if (el === up || up.contains(el) || nav.contains(el)) continue;
      const cs = getComputedStyle(el); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.height > innerHeight / 2) continue;
      if (r.right > innerWidth - 90 && r.bottom > innerHeight - 140) b = Math.max(b, innerHeight - r.top + 12);
    }
    up.style.bottom = `calc(${b}px + env(safe-area-inset-bottom, 0px))`;
  };
  // Aparece tras bajar dos pantallas, solo en páginas largas, y se va cuando el pie (con su propio «Volver arriba») entra en pantalla
  let pend = 0, pie = false;
  const mira = () => { pend = 0; const h = root.scrollHeight - innerHeight, y = scrollY;
    const ver = !pie && root.scrollHeight > innerHeight * 3 && y > innerHeight * 2;
    if (ver && !up.classList.contains('visible')) sitio();
    up.classList.toggle('visible', ver); up.style.setProperty('--pr', h > 0 ? (y / h).toFixed(3) : 0); };
  new IntersectionObserver(([e]) => { pie = e.isIntersecting; mira(); }).observe(foot);
  addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(mira); }, { passive: true });
  addEventListener('resize', sitio); mira();

  // ---------- Fondo vivo y barra de lectura en todos los casos ----------
  // Luces suaves que flotan y se desplazan al bajar, con los colores del propio caso. Si el caso ya tiene su fondo animado (data-fondo), no se añade.
  const barra = d.createElement('div'); barra.className = 'pleer'; barra.setAttribute('aria-hidden', 'true'); nav.append(barra);
  const leer = () => { const h = root.scrollHeight - innerHeight; barra.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener('scroll', leer, { passive: true }); leer();
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!root.hasAttribute('data-fondo')) {
    const rgb = (c) => (c.match(/\d+(\.\d+)?/g) || []).map(Number);
    const opaco = (c) => { const v = rgb(c); return v.length >= 3 && (v[3] === undefined || v[3] > .5); };
    // Color de acento: el del primer botón o enlace destacado del caso
    const cand = [...d.querySelectorAll('main a[class], main button, h1 em, h1 i, h1 span, .btn, [class*="cta"]')].filter((el) => !el.closest('.pnav,.pfoot')).slice(0, 30);
    const tonos = [];
    for (const el of cand) { const cs = getComputedStyle(el); for (const c of [cs.backgroundColor, cs.color]) { const v = rgb(c); if (v.length < 3 || v[3] === 0) continue;
      const mx = Math.max(...v.slice(0, 3)), mn = Math.min(...v.slice(0, 3)); if (mx - mn > 60) tonos.push(v.slice(0, 3)); } if (tonos.length >= 2) break; }
    if (root.dataset.vivo) tonos.splice(0, tonos.length, ...root.dataset.vivo.split(';').map((t) => t.split(',').map(Number))); // el caso puede fijar sus colores (data-vivo="r,g,b;r,g,b")
    if (!tonos.length) tonos.push([167, 51, 255]); if (tonos.length < 2) tonos.push([255, 92, 173]);
    const cv = d.createElement('canvas'); cv.className = 'pfondo'; cv.setAttribute('aria-hidden', 'true'); d.body.prepend(cv);
    const cx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1;
    const tam = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; };
    tam(); addEventListener('resize', tam);
    const N = innerWidth < 700 ? 4 : 6;
    const luces = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), r: .28 + Math.random() * .22, c: tonos[i % tonos.length], v: .00006 + Math.random() * .00008, f: Math.random() * 6.28, z: .15 + Math.random() * .5 }));
    const motas = Array.from({ length: innerWidth < 700 ? 18 : 34 }, () => ({ x: Math.random(), y: Math.random(), s: .6 + Math.random() * 1.6, z: .2 + Math.random() * .8, f: Math.random() * 6.28 }));
    let t = 0, last = 0, vivoOn = true;
    const pinta = (now) => {
      if (vivoOn && !rm.matches) requestAnimationFrame(pinta);
      if (now - last < 33) return; last = now; t += 33;
      const sy = scrollY; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
            for (const l of luces) {
        const x = (l.x + Math.sin(t * l.v + l.f) * .12) * W, y = (((l.y + Math.cos(t * l.v * .8 + l.f) * .1) * H - sy * l.z * .35) % (H * 1.4) + H * 1.4) % (H * 1.4) - H * .2;
        const R = l.r * Math.max(W, H), gr = cx.createRadialGradient(x, y, 0, x, y, R);
        gr.addColorStop(0, `rgba(${l.c},.13)`); gr.addColorStop(1, `rgba(${l.c},0)`);
        cx.fillStyle = gr; cx.fillRect(x - R, y - R, R * 2, R * 2);
      }
            for (const m of motas) {
        const y = ((m.y * H - sy * m.z * .5 - t * .004 * m.z) % H + H) % H, x = m.x * W + Math.sin(t * .0006 + m.f) * 14;
        cx.fillStyle = `rgba(${tonos[m.f > 3.14 ? 0 : 1]},${.25 + m.z * .3})`;
        cx.beginPath(); cx.arc(x, y, m.s, 0, 6.29); cx.fill();
      }
    };
    requestAnimationFrame(pinta);
    // Se pausa con la pestaña oculta; si el sistema pide menos movimiento queda quieto (un fotograma)
    d.addEventListener('visibilitychange', () => { const on = !d.hidden; if (on && !vivoOn) { vivoOn = true; requestAnimationFrame(pinta); } vivoOn = on; });
    rm.addEventListener?.('change', () => requestAnimationFrame(pinta));
  }
  root.classList.add('con-vivo');

  baja();
  setTimeout(sitio, 1600);
  addEventListener('load', () => { baja(); sitio(); });
  setTimeout(baja, 1500);   // lo que el caso crea tarde (índices, barras de progreso)
  addEventListener('resize', () => root.style.setProperty('--pnav-h', H() + 'px'));
})();
