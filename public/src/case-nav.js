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
  const DEST = [['Capsule Corp', 'https://db.rodrigonegrete.es/', true], ['Events Planner', '/aem/'], ['Invitoo', '/invitoo/']];
  const MAS = [['Chimpom', '/chimpom/'], ['Flipera', '/flipera/'], ['Mariani Tasty’s', '/mariani/'], ['Copeteo', '/copeteo/'], ['ISA', '/isa/'], ['Casa Trío', '/casa-trio/']];
  const here = location.pathname.replace(/index\.html$/, '');
  const li = ([t, u, ext]) => `<li><a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}${u === here ? ' aria-current="page"' : ''}>${t}<span aria-hidden="true">↗</span></a></li>`;
  const foot = d.createElement('footer');
  foot.className = 'pfoot';
  foot.innerHTML = `<div class="pfoot-in">
    <div class="pfoot-top">
      <div><p class="pfoot-st"><span aria-hidden="true"></span>${FL.st}</p>
        <p class="pfoot-name">Rodrigo <b>Negrete</b><i aria-hidden="true"></i></p>
        <p class="pfoot-role">${FL.role}</p></div>
      <a class="pfoot-cta" href="${MAIL}">${FL.cta}<span aria-hidden="true">↗</span></a>
    </div>
    <div class="pfoot-cols">
      <div><p class="pfoot-h">${FL.nav}</p><ul><li><a href="/">${FL.home}<span aria-hidden="true">↗</span></a></li>${IDS.map((id, i) => `<li><a href="/#${id}">${L.l[i]}<span aria-hidden="true">↗</span></a></li>`).join('')}</ul></div>
      <div><p class="pfoot-h">${FL.dest}</p><ul>${DEST.map(li).join('')}</ul></div>
      <div><p class="pfoot-h">${FL.more}</p><ul>${MAS.filter(([, u]) => u !== here).slice(0, 5).map(li).join('')}</ul></div>
      <div><p class="pfoot-h">${FL.con}</p><ul><li><a href="${MAIL}">Email<span aria-hidden="true">↗</span></a></li><li><a href="https://linkedin.com/in/rodrigonegretearos" target="_blank" rel="noopener">LinkedIn<span aria-hidden="true">↗</span></a></li><li><a href="https://github.com/Ronegret" target="_blank" rel="noopener">GitHub<span aria-hidden="true">↗</span></a></li></ul></div>
    </div>
    <div class="pfoot-bot"><span>© ${new Date().getFullYear()} · ${FL.rights}</span><a href="#" class="pfoot-up" data-arriba>${FL.top} ↑</a></div>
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

  baja();
  setTimeout(sitio, 1600);
  addEventListener('load', () => { baja(); sitio(); });
  setTimeout(baja, 1500);   // lo que el caso crea tarde (índices, barras de progreso)
  addEventListener('resize', () => root.style.setProperty('--pnav-h', H() + 'px'));
})();
