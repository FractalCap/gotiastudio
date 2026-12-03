/* =========================================================
   Gotiastudio — Los gráficos animados de como-funciona.html
   Cada pieza dice cómo entra (data-a), cuándo (data-t) y cuánto dura (data-d), en milisegundos.
   El gráfico arranca al verse, vuelve a empezar si se sale y se regresa, y el botón lo repite.
   Con "reducir movimiento" en el equipo se queda el dibujo terminado y solo se mueve si la
   persona toca "Ver animación". Usa element.animate(): la versión Lite apaga las de CSS.
   ========================================================= */
(() => {
  const figs = [...document.querySelectorAll('[data-cf]')];
  if (!figs.length || !Element.prototype.animate) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.22, 1, .36, 1)', IO = 'cubic-bezier(.65, 0, .35, 1)';

  // nombre: [duración, curva, cuadros]. Todas terminan como la pieza está dibujada en la página
  const KINDS = {
    sube: [600, OUT, () => [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }]],
    entra: [600, OUT, () => [{ opacity: 0, translate: '-22px 0' }, { opacity: 1, translate: '0 0' }]],
    funde: [500, 'ease', () => [{ opacity: 0 }, { opacity: 1 }]],
    pop: [550, 'cubic-bezier(.3, 1.6, .5, 1)', () => [{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }]],
    cae: [600, 'cubic-bezier(.3, 1.5, .5, 1)', () => [{ opacity: 0, translate: '0 -46px' }, { opacity: 1, translate: '0 0' }]],
    // crece a lo largo: de lado, o hacia abajo si la pieza es vertical (el recorrido en el celular)
    crecex: [900, IO, (el) => [{ scale: el.offsetHeight > el.offsetWidth ? '1 0' : '0 1' }, { scale: '1 1' }]],
    escribe: [1200, 'steps(26)', () => [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]],
    traza: [1500, IO, () => [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]],   // una línea que se dibuja (pathLength="1")
    mueve: [900, IO, (el) => [{ translate: el.dataset.desde }, { translate: '0 0' }]],
    // varios puntos, con una pausa en cada uno
    ruta: [3000, 'linear', (el) => {
      const p = el.dataset.ruta.split('|'), n = p.length - 1, f = [];
      p.forEach((translate, i) => {
        if (i) f.push({ translate, offset: i / n });
        if (i < n) f.push({ translate, offset: (i + .55) / n, easing: IO });
        if (!i) f.unshift({ translate, offset: 0 });
      });
      return f;
    }],
    // se ven solo un momento: en el dibujo terminado están ocultas
    destello: [1200, 'linear', () => [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }]],
    onda: [1200, OUT, () => [{ opacity: .6, scale: .2 }, { opacity: 0, scale: 1.6 }]],
    haz: [3600, IO, () => [{ opacity: 0, translate: '0 -100%' }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .92 }, { opacity: 0, translate: '0 0' }]],
    dedo: [1800, IO, () => [{ opacity: 0, translate: '-70px -80px', scale: 1 }, { opacity: 1, translate: '0 0', scale: 1, offset: .55 }, { opacity: 1, translate: '0 0', scale: .7, offset: .68 }, { opacity: 1, translate: '0 0', scale: 1, offset: .82 }, { opacity: 0, translate: '0 0', scale: 1 }]],
    pulsa: [1800, 'ease', () => [{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1, offset: .25 }, { scale: 1, offset: .8 }, { scale: .93, offset: .88 }, { opacity: 1, scale: 1 }]]
  };

  const stop = (fig) => { (fig._cf || []).forEach((a) => a.cancel()); fig._cf = []; };
  const play = (fig) => {
    stop(fig);
    fig._cf = [...fig.querySelectorAll('[data-a]')].map((el) => {
      const [d, easing, frames] = KINDS[el.dataset.a];
      const a = el.animate(frames(el), { delay: +el.dataset.t, duration: +el.dataset.d || d, easing, fill: 'backwards' });
      return a;
    });
    // los tres puntos de "escribiendo…" saltan mientras se ven
    fig.querySelectorAll('.cf-puntos').forEach((box) => [...box.children].forEach((dot, i) => {
      fig._cf.push(dot.animate([{ translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }], { delay: +box.dataset.t + i * 130, duration: 600, iterations: 4 }));
    }));
  };

  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
    if (!isIntersecting) { stop(target); target._on = false; return; }
    if (intersectionRatio < .35 || target._on || calm.matches) return;
    target._on = true;
    play(target);
  }), { threshold: [0, .35] });

  figs.forEach((fig) => {
    seen.observe(fig);
    fig.querySelector('.cf-play').addEventListener('click', () => { fig._on = true; play(fig); });
  });
})();
