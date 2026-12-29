/* Contacto: traspaso a humano. Cada intención prepara el email (mailto con asunto y cuerpo) y el WhatsApp (texto);
   la persona revisa y envía. Footer: la system card se "enciende" al entrar en vista. Sin JS, los enlaces normales siguen ahí. */
import { T } from './content.js';

const doc = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const t = () => T[doc.lang] || T.es;

const hx = document.querySelector('[data-hx]');
const mail = document.querySelector('[data-hx-mail]');
const wa = document.querySelector('[data-hx-wa]');
if (hx && mail && wa) {
  // Los datos de contacto se leen de los enlaces que ya hay en la página
  const addr = mail.getAttribute('href').replace(/^mailto:/, '').split('?')[0];
  const waBase = wa.getAttribute('href').split('?')[0];
  const draft = hx.querySelector('.hx-draft'), st = hx.querySelector('.hx-st'), subj = hx.querySelector('.hx-subj');
  const body = hx.querySelector('.hx-body'), live = hx.querySelector('.hx-sr'), btns = [...hx.querySelectorAll('.hx-i')];
  hx.querySelector('.hx-addr').textContent = addr;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const marks = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>'); // huecos a rellenar
  const enc = encodeURIComponent;
  // RFC 6068: saltos de línea como CRLF dentro del body del mailto
  const mailto = (s, b) => `mailto:${addr}?subject=${enc(s)}&body=${enc(b.replace(/\r?\n/g, '\r\n'))}`;
  const waLink = (w) => `${waBase}?text=${enc(w)}`;

  let cur = '', timer = 0;
  const render = (k, animate) => {
    const L = t();
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    if (!k) { st.textContent = L.hx_st_idle; return; }
    const s = L[`hx_${k}_s`], b = L[`hx_${k}_b`], w = L[`hx_${k}_w`];
    mail.href = mailto(s, b);
    wa.href = waLink(w);
    hx.querySelectorAll('.hx-go-m').forEach((a) => { a.href = mail.href; });
    hx.querySelectorAll('.hx-go-w').forEach((a) => { a.href = wa.href; });
    subj.innerHTML = marks(s);
    body.innerHTML = b.split('\n').map((ln) => `<span class="hx-ln">${ln ? marks(ln) : '&nbsp;'}</span>`).join('');
    body.querySelectorAll('.hx-ln').forEach((el, i) => el.style.setProperty('--i', i));
    clearTimeout(timer);
    const ready = () => {
      draft.dataset.state = 'ready'; st.textContent = L.hx_st_ready;
      mail.classList.add('hx-armed'); wa.classList.add('hx-armed');
    };
    if (animate && motion.matches) {
      draft.dataset.state = 'busy'; st.textContent = L.hx_st_busy;
      // reinicia la animación de escritura y el barrido aunque se repita la misma intención
      draft.classList.remove('hx-run'); void draft.offsetWidth; draft.classList.add('hx-run');
      timer = setTimeout(ready, 520);
    } else ready();
  };

  hx.querySelector('.hx-intents').addEventListener('click', (e) => {
    const b = e.target.closest('.hx-i');
    if (!b) return;
    cur = b.dataset.k;
    render(cur, true);
    live.textContent = '';
    setTimeout(() => { live.textContent = t().hx_live + t()[`hx_${cur}_s`]; }, 40);
  });
  // applyLang reescribe los data-i y luego cambia lang: se rehace el borrador en el idioma nuevo
  new MutationObserver(() => { if (cur) render(cur, false); else render('', false); })
    .observe(doc, { attributes: true, attributeFilter: ['lang'] });
  render('', false);

  // Desplegable «¿Prefieres que te prepare el mensaje?»: empieza cerrado; al abrir se repite la escritura si ya había intención
  const prep = document.querySelector('[data-prep]');
  const pBtn = prep?.querySelector('.c-prep-btn'), pPanel = prep && document.getElementById(pBtn.getAttribute('aria-controls'));
  if (prep && pBtn && pPanel) {
    prep.hidden = false;
    pBtn.addEventListener('click', () => {
      const open = pBtn.getAttribute('aria-expanded') !== 'true';
      pBtn.setAttribute('aria-expanded', String(open));
      pPanel.hidden = !open;
      if (open) { if (cur) render(cur, true); btns[0]?.focus({ preventScroll: true }); }
    });
  }
}

/* Contacto: «Copiar email». Si el portapapeles falla, se abre el mailto de siempre */
const copyBtn = document.querySelector('[data-copy]');
if (copyBtn) {
  const addr = copyBtn.dataset.copy, lbl = copyBtn.querySelector('[data-copy-l]'), live = document.querySelector('[data-copy-live]');
  let tm = 0;
  const ok = () => {
    copyBtn.classList.add('c-ok'); lbl.textContent = t().contact_copied;
    if (live) { live.textContent = ''; setTimeout(() => { live.textContent = t().contact_copied_live; }, 40); } // se vacía antes para que repetir el clic se anuncie otra vez
    clearTimeout(tm);
    tm = setTimeout(() => { copyBtn.classList.remove('c-ok'); lbl.textContent = t().contact_copy; }, 2000);
  };
  const legacy = () => {
    const ta = document.createElement('textarea');
    ta.value = addr; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.append(ta); ta.select();
    let done = false; try { done = document.execCommand('copy'); } catch (e) { /* sin permiso */ }
    ta.remove(); return done;
  };
  copyBtn.addEventListener('click', () => {
    const fail = () => { if (legacy()) ok(); else location.href = `mailto:${addr}`; };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(addr).then(ok, fail);
    else fail();
  });
}

/* Contacto y footer: las animaciones infinitas (aurora, punto de estado, estrellas, brillo) se pausan fuera de pantalla */
if ('IntersectionObserver' in window) {
  const off = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('c-off', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('#contacto, footer.fx-footer').forEach((el) => { el.classList.add('c-off'); off.observe(el); });
}

/* Footer: system card. Un pulso recorre la tarjeta una vez y las cifras cuentan hasta su valor real (ya escrito en el HTML) */
const card = document.querySelector('[data-sys-card]');
if (card && 'IntersectionObserver' in window) {
  if (motion.matches) card.dataset.armed = ''; // el footer nunca está en el primer pantallazo: se arma sin medir
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    card.classList.add('sys-in');
    if (!motion.matches) return;
    card.querySelectorAll('b[data-sys]').forEach((el) => {
      const end = parseInt(el.textContent, 10);
      if (!(end > 0)) return;
      el.textContent = '0';
      const t0 = performance.now(), dur = 900;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  io.observe(card);
}
