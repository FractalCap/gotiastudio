/* =========================================================
   Gotiastudio — Botón flotante de WhatsApp (index.html y paquetes.html)
   Antes lo mostraban flotantes.js (la guía en audio) y planes.js; desde nov. 2026 las dos
   páginas son más simples y solo hace falta esto: aparece a los 0,6 s y se esconde mientras
   el menú del celular está abierto. El enlace lo arma contacto.js (data-wa).
   ========================================================= */
(() => {
  const wa = document.querySelector('.wa-float');
  if (!wa) return;
  const nav = document.getElementById('nav');
  let shown = false;
  const paint = () => wa.classList.toggle('show', shown && !(nav && nav.classList.contains('nav-open')));
  if (nav) new MutationObserver(paint).observe(nav, { attributes: true, attributeFilter: ['class'] });
  setTimeout(() => { shown = true; paint(); }, 600);
})();

/* Black Days de los agentes: Básico $129.000, Max $380.000 y Max Plus $490.000 (antes $169.000, $449.000 y $590.000). Con asesor ($880.000) no entra.
   Termina el 12 de dic. de 2026 a las 23:59 (hora de Colombia), 12 días después de lanzarlo (30 nov.). Al pasar la fecha, las piezas [data-bd] se esconden
   y vuelven las [data-bd-off] (los precios normales), sin tocar el HTML. La cuenta regresiva va en [data-bd-count].
   La oferta de antes (Pack Lanzamiento, 26 nov. – 6 dic.) está en lanzamiento.js.pre-agentes.bak */
(() => {
  const END = new Date('2026-12-12T23:59:59-05:00').getTime();
  const on = document.querySelectorAll('[data-bd]');
  const off = document.querySelectorAll('[data-bd-off]');
  const counts = document.querySelectorAll('[data-bd-count]');
  if (!on.length) return;
  const pad = (n) => String(n).padStart(2, '0');
  let timer = 0;
  const tick = () => {
    const left = END - Date.now();
    if (left <= 0) {
      on.forEach((el) => { el.hidden = true; });
      off.forEach((el) => { el.hidden = false; });
      clearInterval(timer);
      return;
    }
    const s = Math.floor(left / 1000);
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    counts.forEach((el) => {
      const l = el.closest('[data-l]');
      const en = l ? l.getAttribute('data-l') === 'en' : document.documentElement.classList.contains('lang-en');
      const days = d ? `${d} ${en ? (d === 1 ? 'day' : 'days') : (d === 1 ? 'día' : 'días')} ` : '';
      el.textContent = `${days}${pad(h)}:${pad(m)}:${pad(sec)}`;
    });
  };
  tick();
  timer = setInterval(tick, 1000);
})();

/* Casos reales (index.html, #resultados), "en vivo":
   - El número es un contador de dígitos que giran. Muestra un ESTIMADO: la cifra de Instagram (data-live) más el ritmo
     de los últimos días (data-rate, vistas por día) desde la fecha de los datos (data-at), máximo 7 días; luego se queda quieto.
   - Al verse la tarjeta, los dígitos giran desde cero hasta la cifra y la gráfica se dibuja; después, cada 1 a 2 segundos,
     el número sube un poco (solo giran los últimos dígitos). El total de arriba ([data-total]) es la suma de las tarjetas.
   - La gráfica sale de data-series (vistas por día, de 0 a 100, calcadas de las estadísticas de Instagram).
   - Con movimiento reducido, los números cambian sin girar y la gráfica aparece ya dibujada. */
(() => {
  const cards = [...document.querySelectorAll('[data-live]')];
  const totals = document.querySelectorAll('[data-total]');
  if (!cards.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('anim');
  const fmt = { es: new Intl.NumberFormat('de-DE'), en: new Intl.NumberFormat('en-US') };
  const langOf = (n) => ((n.getAttribute('data-l') || (n.closest('[data-l]') || n).getAttribute('data-l')) === 'en' ? 'en' : 'es');
  const MAX_AHEAD = 7 * 864e5;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  let uid = 0;

  // el estimado de ahora: la cifra de Instagram + el ritmo diario por el tiempo que ha pasado (máximo 7 días)
  const estimate = (c) => {
    const base = Number(c.dataset.live) || 0, rate = (Number(c.dataset.rate) || 0) / 864e5;
    const at = Date.parse(c.dataset.at || '');
    const since = isNaN(at) ? 0 : Math.min(Math.max(Date.now() - at, 0), MAX_AHEAD);
    return Math.round(base + rate * since);
  };

  // el contador: una columna de 0 a 9 por dígito, que gira hasta el número; los puntos y comas quedan fijos
  function odometer(el, text, stagger) {
    const shape = text.replace(/\d/g, '0');
    if (el._shape !== shape) {
      el._shape = shape;
      el._strips = [];
      const vis = document.createElement('span');
      vis.className = 'od';
      vis.setAttribute('aria-hidden', 'true');
      for (const ch of shape) {
        if (ch === '0') {
          const d = document.createElement('span'), s = document.createElement('span');
          d.className = 'od-d';
          s.className = 'od-s';
          for (let i = 0; i < 10; i++) { const n = document.createElement('span'); n.textContent = i; s.appendChild(n); }
          d.appendChild(s);
          vis.appendChild(d);
          el._strips.push(s);
        } else {
          const sep = document.createElement('span');
          sep.className = 'od-sep';
          sep.textContent = ch;
          vis.appendChild(sep);
        }
      }
      el._sr = document.createElement('span');
      el._sr.className = 'sr-only';
      el.replaceChildren(vis, el._sr);
      void el.offsetHeight;   // para que el primer giro se anime desde cero
    }
    const digits = text.replace(/\D/g, '');
    el._strips.forEach((s, i) => {
      s.style.transitionDelay = stagger ? (i * 70) + 'ms' : '0ms';
      s.style.transform = `translateY(${-Number(digits[i])}em)`;
    });
    el._sr.textContent = text;
  }

  const paint = (c, v, stagger) => c.querySelectorAll('.caso-num').forEach((n) => odometer(n, fmt[langOf(n)].format(v), stagger));
  const paintTotal = () => {
    const sum = cards.reduce((a, c) => a + (c._v || estimate(c)), 0);
    totals.forEach((t) => { t.textContent = fmt[langOf(t)].format(sum); });
  };

  // la gráfica: línea con los colores de Instagram, el área suave debajo y un punto que late al final
  function chart(box) {
    const data = (box.dataset.series || '').split(',').map(Number).filter((v) => !isNaN(v));
    if (data.length < 2) return null;
    const w = Math.max(box.clientWidth, 120), h = box.clientHeight || 92, pad = 6, id = 'cg' + (++uid);
    const max = Math.max(...data) || 1;
    const pts = data.map((v, i) => [pad + (i * (w - pad * 2)) / (data.length - 1), h - pad - (v / max) * (h - pad * 2)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h });
    const defs = svgEl('defs', {});
    const lg = svgEl('linearGradient', { id: id + 'l', x1: '0', x2: '1', y1: '0', y2: '0' });
    [['0', '#833ab4'], ['.55', '#dd2a7b'], ['1', '#f58529']].forEach(([o, c]) => lg.appendChild(svgEl('stop', { offset: o, 'stop-color': c })));
    const ag = svgEl('linearGradient', { id: id + 'a', x1: '0', x2: '0', y1: '0', y2: '1' });
    [['0', 'rgba(221,42,123,.28)'], ['1', 'rgba(221,42,123,0)']].forEach(([o, c]) => ag.appendChild(svgEl('stop', { offset: o, 'stop-color': c })));
    defs.append(lg, ag);
    const last = pts[pts.length - 1];
    const area = svgEl('path', { class: 'c-area', d: `${d} L${last[0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`, fill: `url(#${id}a)` });
    const line = svgEl('path', { class: 'c-line', d, stroke: `url(#${id}l)` });
    const ring = svgEl('circle', { class: 'c-ring', cx: last[0], cy: last[1], r: 4 });
    const dot = svgEl('circle', { class: 'c-dot', cx: last[0], cy: last[1], r: 3.6 });
    svg.append(defs, area, line, ring, dot);
    box.replaceChildren(svg);
    return { box, area, line, dot, len: line.getTotalLength() };
  }
  function draw(g) {
    if (!g) return;
    if (calm) { g.box.classList.add('is-done'); return; }
    g.line.style.strokeDasharray = g.len;
    g.line.style.strokeDashoffset = g.len;
    g.area.style.opacity = 0;
    g.dot.style.opacity = 0;
    const t0 = performance.now(), dur = 2200;
    const step = (now) => {
      const e = ease(Math.min(1, (now - t0) / dur));
      g.line.style.strokeDashoffset = g.len * (1 - e);
      g.area.style.opacity = e;
      if (e < 1) requestAnimationFrame(step);
      else { g.dot.style.opacity = 1; g.box.classList.add('is-done'); }
    };
    requestAnimationFrame(step);
  }

  // cada 1 a 2 segundos: el estimado de ese momento (solo giran los dígitos que cambian)
  function live(c) {
    const next = () => {
      const v = estimate(c);
      if (v !== c._v) { c._v = v; paint(c, v, false); paintTotal(); }
      setTimeout(next, 1000 + Math.random() * 1000);
    };
    setTimeout(next, calm ? 1000 : 2600);
  }

  function start(c) {
    const box = c.querySelector('.caso-chart');
    const g = box ? chart(box) : null;
    c._v = estimate(c);
    if (calm) { paint(c, c._v, false); paintTotal(); draw(g); live(c); return; }
    c.classList.add('od-still');
    paint(c, 0, false);
    void c.offsetHeight;
    c.classList.remove('od-still');
    paint(c, c._v, true);
    paintTotal();
    draw(g);
    live(c);
  }

  // al cargar: el contador ya armado con el estimado de ahora (quieto) y las gráficas dibujadas
  cards.forEach((c) => {
    c._v = estimate(c);
    c.classList.add('od-still');
    paint(c, c._v, false);
    void c.offsetHeight;   // que quede quieto, sin girar al cargar
    c.classList.remove('od-still');
    const box = c.querySelector('.caso-chart');
    if (box) chart(box);
  });
  paintTotal();

  let rw = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - rw) < 40) return;
    rw = innerWidth;
    cards.forEach((c) => { const box = c.querySelector('.caso-chart'); if (box && box.classList.contains('is-done')) chart(box); });
  });

  if (!('IntersectionObserver' in window)) { cards.forEach(start); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    start(en.target);
  }), { threshold: 0.35 });
  cards.forEach((c) => io.observe(c));
})();

/* Cada agente, a fondo (index.html, #cada-agente, justo arriba del footer):
   - Pestañas accesibles (role="tab"): con el mouse, con el dedo o con las flechas del teclado.
   - La burbuja con ojos (.ax-bub) viaja hasta la pestaña elegida: se aplasta y rebota al llegar, mira hacia donde va
     y cambia de color (el color lo funde el CSS). Se recoloca sola si cambia el tamaño de la ventana o el idioma.
   - Mientras la sección se ve, pasa sola al siguiente agente cada 8 s (DUR; lo marca el anillo alrededor de la burbuja).
     Se pausa con el mouse encima o con el foco dentro, y deja de pasar sola en cuanto el visitante elige un agente
     o toca el cuadro. El anillo y el rebote van con element.animate(): la web va en versión Esencial (html.lite),
     que apaga las animaciones con @keyframes del CSS.
   - Con movimiento reducido o en la versión liviana (html.lowend) no pasa sola y todo cambia sin animación. */
(() => {
  const box = document.querySelector('[data-ax]');
  if (!box) return;
  const rail = box.querySelector('.ax-rail');
  const bub = box.querySelector('.ax-bub');
  const orb = bub && bub.querySelector('.ag-orb');
  const ring = bub && bub.querySelector('.ax-ring circle');
  const tabs = [...box.querySelectorAll('.ax-tab')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  if (!rail || !bub || !tabs.length || panels.some((p) => !p)) return;
  const still = (document.documentElement.classList.contains('lowend') || matchMedia('(prefers-reduced-motion: reduce)').matches) && !document.documentElement.classList.contains('anim');
  const DUR = 8000;
  let cur = -1, lookTimer = 0, ringAnim = null;
  let auto = !still, inView = false, hover = false;

  // la burbuja, encima de la pestaña elegida (instant: sin viajar, al cargar o al cambiar el tamaño)
  const place = (instant) => {
    const t = tabs[cur];
    if (!t) return;
    if (instant) box.classList.add('ax-snap');
    bub.style.width = t.offsetWidth + 'px';
    bub.style.height = t.offsetHeight + 'px';
    bub.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop}px)`;
    if (instant) { void bub.offsetWidth; box.classList.remove('ax-snap'); }
  };

  // pasar sola: solo mientras la sección se ve, sin el mouse encima y sin el foco dentro
  const paintPause = () => {
    const paused = !inView || hover || box.contains(document.activeElement);
    box.classList.toggle('is-paused', paused);
    if (ringAnim && ringAnim.playState !== 'finished') { if (paused) ringAnim.pause(); else ringAnim.play(); }
  };
  const stopAuto = () => {
    auto = false;
    box.classList.remove('is-auto');
    if (ringAnim) { ringAnim.cancel(); ringAnim = null; }
  };
  // el anillo se llena en DUR y, al cerrarse, la burbuja viaja al siguiente agente
  const startRing = () => {
    if (ringAnim) { ringAnim.cancel(); ringAnim = null; }
    if (!auto || !ring || !ring.animate) return;
    ringAnim = ring.animate([{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], { duration: DUR, easing: 'linear', fill: 'forwards' });
    ringAnim.onfinish = () => { if (auto) select(cur + 1, false); };
    paintPause();
  };

  const select = (i, focus) => {
    i = (i + tabs.length) % tabs.length;
    if (i === cur) return;
    const from = tabs[cur], to = tabs[i];
    cur = i;
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[k].classList.toggle('is-on', on);
    });
    box.dataset.ag = to.dataset.ag;
    if (from && !still) {
      // mira hacia donde va y, al llegar, se aplasta y rebota como una gota
      const dx = to.offsetLeft - from.offsetLeft, dy = to.offsetTop - from.offsetTop, len = Math.hypot(dx, dy) || 1;
      bub.style.setProperty('--lx', (dx / len * 2.6).toFixed(2) + 'px');
      bub.style.setProperty('--ly', (dy / len * 2.2).toFixed(2) + 'px');
      clearTimeout(lookTimer);
      lookTimer = setTimeout(() => { bub.style.removeProperty('--lx'); bub.style.removeProperty('--ly'); }, 750);
      if (orb && orb.animate) {
        orb.animate([
          { transform: 'scale(1, 1)' },
          { transform: 'scale(1.16, .86)', offset: 0.2 },
          { transform: 'scale(.9, 1.1)', offset: 0.55 },
          { transform: 'scale(1.05, .96)', offset: 0.8 },
          { transform: 'scale(1, 1)' }
        ], { duration: 760, easing: 'ease-out' });
      }
    }
    place(!from);
    if (focus) to.focus();
    startRing();
  };

  if (auto) {
    box.classList.add('is-auto');
    paintPause();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; paintPause(); }, { threshold: 0.4 }).observe(box);
    } else { inView = true; paintPause(); }
    box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; paintPause(); } });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; paintPause(); } });
    box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') stopAuto(); });   // en el celular: al tocar, se queda donde está
    box.addEventListener('focusin', paintPause);
    box.addEventListener('focusout', () => setTimeout(paintPause, 0));
  }

  tabs.forEach((t, i) => t.addEventListener('click', () => { stopAuto(); select(i, false); }));
  rail.addEventListener('keydown', (e) => {
    const k = e.key;
    let i = null;
    if (k === 'ArrowRight' || k === 'ArrowDown') i = cur + 1;
    else if (k === 'ArrowLeft' || k === 'ArrowUp') i = cur - 1;
    else if (k === 'Home') i = 0;
    else if (k === 'End') i = tabs.length - 1;
    if (i === null) return;
    e.preventDefault();
    stopAuto();
    select(i, true);
  });

  // empieza en la pestaña marcada en el HTML (la primera)
  select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')), false);

  // se recoloca si cambia el tamaño de algo (ventana, letra cargada, idioma)
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => place(true));
    ro.observe(rail);
    tabs.forEach((t) => ro.observe(t));
  } else {
    addEventListener('resize', () => place(true));
  }
  document.addEventListener('gotia:lang', () => place(true));
})();

/* Modo animado (index.html): el botón junto al logo ([data-anim-toggle]) enciende o apaga html.anim y lo recuerda
   (gotia-anim). El <head> lo aplica antes de pintar si ya estaba encendido. Encendido: las secciones aparecen al bajar
   (se les pone data-reveal y main.js/styles.css ya tienen el efecto), el título vuelve a entrar y todas las
   animaciones de la web corren. Apagado: todo queda visible y quieto (html.lite). */
(() => {
  const btn = document.querySelector('[data-anim-toggle]');
  if (!btn) return;
  const root = document.documentElement;
  // lo que entra al bajar: los títulos de cada sección, las tarjetas y los bloques (uno tras otro dentro de su grupo)
  const SEL = ['.lz-head', '.caso', '.ag-card', '.step', '#app .container > *', '.lz-pack', '.lz-note-plans',
    '.faq-copy', '.qa', '.lz-final', '#cada-agente .container > *:not(.lz-head)'];
  let tagged = false, io = null;
  const tag = () => {
    if (tagged) return;
    tagged = true;
    SEL.forEach((sel) => document.querySelectorAll('main ' + sel).forEach((el) => {
      if (el.hasAttribute('data-reveal') || el.closest('#top')) return;
      el.setAttribute('data-reveal', '');
      el.setAttribute('data-anim-tag', '');
      const group = [...el.parentElement.children].filter((c) => c.matches(sel));
      el.style.setProperty('--d', (Math.max(0, group.indexOf(el)) * 0.08).toFixed(2) + 's');
    }));
  };
  const observe = () => {
    const els = document.querySelectorAll('[data-anim-tag]');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    io = io || new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => { el.classList.remove('in'); io.observe(el); });
  };
  const heroIntro = () => {
    document.body.classList.remove('is-ready');
    void document.body.offsetHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-ready')));
  };
  const on = () => {
    root.classList.add('anim');
    root.classList.remove('lowend');   // si lo pidió, se anima aunque el equipo sea lento
    btn.setAttribute('aria-pressed', 'true');
    tag();
    observe();
    heroIntro();
  };
  const off = () => {
    root.classList.remove('anim');
    btn.setAttribute('aria-pressed', 'false');
    document.querySelectorAll('[data-anim-tag]').forEach((el) => el.classList.add('in'));
  };
  // si quien visita lo encendió, la web no pasa sola a Lite (main.js la activa cuando el equipo parece lento)
  new MutationObserver(() => {
    if (root.classList.contains('anim') && root.classList.contains('lowend')) root.classList.remove('lowend');
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  if (root.classList.contains('anim')) on();
  btn.addEventListener('click', () => {
    (window.gotia = window.gotia || {}).chosen = true;
    const turnOn = !root.classList.contains('anim');
    try { localStorage.setItem('gotia-anim', turnOn ? '1' : '0'); } catch (e) {}
    if (turnOn) on(); else off();
  });
})();

/* Modo animado, a fondo (index.html): lo que necesita JavaScript.
   - Los ojos de las burbujas siguen al cursor; en pantallas táctiles miran alrededor solos.
   - Burbujas de cristal que suben por el fondo (.anim-sky) y la barra de avance de arriba (.anim-progress).
   - La "G" del hero baja más despacio que la página (profundidad, --py).
   Todo arranca al encender el botón y se detiene al apagarlo. */
(() => {
  if (!document.querySelector('[data-anim-toggle]')) return;
  const root = document.documentElement;
  const isOn = () => root.classList.contains('anim');
  const touch = matchMedia('(hover: none)').matches;
  let sky = null, bar = null, heroG = document.querySelector('.hero-g'), wander = 0, raf = 0, mx = -1, my = -1;

  // los ojos: miran hacia el cursor, hasta un 6 % del ancho de la burbuja
  const look = () => {
    raf = 0;
    document.querySelectorAll('.ag-orb').forEach((o) => {
      const r = o.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
      const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260), max = r.width * 0.06;
      o.style.setProperty('--lx', (dx / d * max * k).toFixed(2) + 'px');
      o.style.setProperty('--ly', (dy / d * max * k).toFixed(2) + 'px');
    });
  };
  addEventListener('pointermove', (e) => {
    if (!isOn() || e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (!raf) raf = requestAnimationFrame(look);
  }, { passive: true });
  // en celular: cada burbuja mira hacia un lado distinto de vez en cuando
  const wanderOnce = () => document.querySelectorAll('.ag-orb').forEach((o) => {
    const max = (o.offsetWidth || 40) * 0.06, a = Math.random() * Math.PI * 2, k = Math.random() < 0.25 ? 0 : 1;
    o.style.setProperty('--lx', (Math.cos(a) * max * k).toFixed(2) + 'px');
    o.style.setProperty('--ly', (Math.sin(a) * max * k * 0.7).toFixed(2) + 'px');
  });

  // las burbujas del fondo: tamaños, lugares y velocidades distintas
  const makeSky = () => {
    if (sky) return;
    sky = document.createElement('div');
    sky.className = 'anim-sky';
    sky.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 700 ? 8 : 14;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), size = 14 + Math.round(Math.random() * 58), t = 20 + Math.random() * 24;
      b.style.cssText = `--x:${(Math.random() * 96).toFixed(1)}%;--s:${size}px;--t:${t.toFixed(1)}s;--dl:${(-Math.random() * t).toFixed(1)}s;--o:${(0.45 + Math.random() * 0.4).toFixed(2)}`;
      sky.appendChild(b);
    }
    const amb = document.querySelector('.ambient');
    if (amb) amb.after(sky); else document.body.prepend(sky);
    bar = document.createElement('div');
    bar.className = 'anim-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  };
  const dropSky = () => { if (sky) sky.remove(); if (bar) bar.remove(); sky = bar = null; };

  // al bajar: la barra de avance y la profundidad de la "G"
  let ticking = false;
  const onScroll = () => {
    if (!isOn() || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
      if (heroG && scrollY < innerHeight * 1.4) heroG.style.setProperty('--py', (scrollY * 0.18).toFixed(1) + 'px');
    });
  };
  addEventListener('scroll', onScroll, { passive: true });

  const sync = () => {
    if (isOn()) {
      makeSky();
      onScroll();
      if (touch && !wander) { wanderOnce(); wander = setInterval(wanderOnce, 2600); }
    } else {
      dropSky();
      clearInterval(wander); wander = 0;
      document.querySelectorAll('.ag-orb').forEach((o) => { o.style.removeProperty('--lx'); o.style.removeProperty('--ly'); });
      if (heroG) heroG.style.removeProperty('--py');
    }
  };
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  sync();
})();
