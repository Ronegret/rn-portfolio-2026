import './sections.css';

/* Sections: separadores entre secciones + una firma propia por sección. Progresivo: sin JS o con reduced-motion todo queda legible y estático. */
const doc = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const $ = (s, r = document) => r.querySelector(s);
const pad = n => String(n).padStart(2, '0');

const I = {
  es: { names: ['Proyectos', 'Sobre mí', 'Stack', 'Laboratorio', 'Trayectoria', 'Testimonios', 'Estilos', 'Contacto'],
    clock: 'Hora en Barcelona' },
  ca: { names: ['Projectes', 'Sobre mi', 'Stack', 'Laboratori', 'Trajectòria', 'Testimonis', 'Estils', 'Contacte'],
    clock: 'Hora a Barcelona' },
  en: { names: ['Projects', 'About', 'Stack', 'Lab', 'Career', 'Testimonials', 'Styles', 'Contact'],
    clock: 'Local time in Barcelona' },
};
const tr = () => I[doc.lang] || I.es;
const onLang = [];
new MutationObserver(() => onLang.forEach(f => f())).observe(doc, { attributes: true, attributeFilter: ['lang'] });

/* ───── (A) Separadores: regla técnica numerada y marquesina, alternados ───── */
const IDS = ['proyectos', 'sobre-mi', 'stack', 'laboratorio', 'trayectoria', 'testimonios', 'estilos', 'contacto'];
IDS.forEach((id, i) => {
  const sec = document.getElementById(id);
  if (!sec) return;
  const d = document.createElement('div');
  d.setAttribute('aria-hidden', 'true'); // decorativo: cada sección ya tiene su h2
  const nm = `<span class="sx-nm" data-k="${i}"></span>`;
  if (i % 2) {
    const half = (nm + '<i class="sx-dot"></i>').repeat(6);
    d.className = 'sx-div sx-mq';
    d.dataset.dir = i % 4 === 1 ? 'l' : 'r';
    d.innerHTML = `<div class="sx-trk">${half}${half}</div>`;
  } else {
    d.className = 'sx-div sx-rule';
    d.innerHTML = `<div class="sx-in"><span class="sx-no" data-t="§${pad(i + 1)}"></span><i class="sx-ln"></i>${nm}<i class="sx-ln sx-ln2"></i><span class="sx-ct" data-t="${pad(i + 1)}/${pad(IDS.length)}"></span></div>`;
  }
  sec.before(d);
});
const names = () => document.querySelectorAll('.sx-nm').forEach(e => { e.dataset.t = tr().names[e.dataset.k]; });
names(); onLang.push(names);

// La marquesina solo corre mientras es visible; al bajar, touch.js la acelera
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('sx-off', !e.isIntersecting)));
  document.querySelectorAll('.sx-mq').forEach(m => { m.classList.add('sx-off'); io.observe(m); });
}

/* (B1) Sobre mí: vive en sx-about.js (importado desde About.astro) */

/* (B2) Laboratorio: el spotlight se sustituye por el registro lab.log (sx-lab.js / sx-lab.css) */

/* ───── (B4) Estilos: barrido circular desde el botón pulsado (View Transitions + clip-path) ───── */
let ox = innerWidth / 2, oy = innerHeight / 2;
addEventListener('click', e => { // en captura: corre antes que el onClick de React, que llama a window.__vt
  const b = e.target.closest?.('.dk, .tc, .mob-themes button');
  if (!b) return;
  const r = b.getBoundingClientRect();
  ox = r.left + r.width / 2; oy = r.top + r.height / 2;
}, true);
const baseVT = window.__vt || (f => f());
window.__vt = fn => {
  if (!document.startViewTransition || !motion.matches) return baseVT(fn);
  doc.classList.add('sx-vt');
  const vt = document.startViewTransition(fn);
  vt.ready.then(() => {
    const R = Math.hypot(Math.max(ox, innerWidth - ox), Math.max(oy, innerHeight - oy));
    doc.animate({ clipPath: [`circle(0px at ${ox}px ${oy}px)`, `circle(${R}px at ${ox}px ${oy}px)`] },
      { duration: 650, easing: 'cubic-bezier(.65, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' });
  }, () => {});
  vt.finished.finally(() => doc.classList.remove('sx-vt'));
};

/* ───── (B5) Contacto: reloj local de Barcelona (sin aria-live) ───── */
const clk = $('[data-clock]');
if (clk) {
  clk.classList.add('sx-clock');
  clk.innerHTML = '<i aria-hidden="true"></i><span></span> <time></time>';
  const lbl = $('span', clk), tm = $('time', clk);
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false });
  let last = '';
  const tick = () => { const s = fmt.format(new Date()); if (s !== last) { last = s; tm.textContent = s; tm.dateTime = s; } };
  const label = () => { lbl.textContent = tr().clock; };
  tick(); label(); onLang.push(label);
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}

/* (B6) Contacto: el «Copiar email» vive en sx-contacto.js */
