(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const journey = $('.journey'), world = $('.world'), route = $('.route'), bean = $('.bean');
  const beanBody = bean.querySelector('ellipse'), drum = $('.drum'), boat = $('.boat');
  const sun = $('.sun'), pin = $('.pin'), fill = $('.meter b');
  const steps = [...document.querySelectorAll('.steps li')];
  const length = route.getTotalLength();

  // horizontal position of each of the five scenes, and the length along the route that reaches it
  const STOPS = [500, 1500, 2500, 3500, 4500];
  const at = STOPS.map((x, i) => {
    if (i === 0) return 0;
    if (i === STOPS.length - 1) return 1;
    let lo = 0, hi = length;
    for (let n = 0; n < 24; n++) {
      const mid = (lo + hi) / 2;
      route.getPointAtLength(mid).x < x ? (lo = mid) : (hi = mid);
    }
    return lo / length;
  });

  // bean colour at each scene: cherry, parchment, green, roasted, roasted
  const TONES = [[178,58,38], [214,184,128], [132,148,98], [112,66,36], [90,48,24]];
  const SKIES = [[242,227,204], [244,220,180], [214,224,218], [236,200,165], [240,225,206]];
  const mix = (list, i, t) => `rgb(${list[i].map((c, k) => Math.round(c + (list[i + 1][k] - c) * t))})`;

  let current = -1, last = -1, size = '';

  function render() {
    const rect = journey.getBoundingClientRect();
    const w = pin.clientWidth, h = pin.clientHeight;
    if (rect.bottom < 0) return;
    const p = clamp(-rect.top / Math.max(1, rect.height - h));
    if (Math.abs(p - last) < 0.00005 && size === w + 'x' + h) return;
    last = p; size = w + 'x' + h;

    // five holds with four journeys between them
    const u = clamp((p - 0.04) / 0.92) * 4;
    const leg = Math.min(3, Math.floor(u));
    const t = smooth(clamp((u - leg - 0.18) / 0.64));
    const k = at[leg] + (at[leg + 1] - at[leg]) * t;
    const point = route.getPointAtLength(k * length);

    // the camera: wide screens see a 1200-unit slice with the scene to the right of the copy
    const wide = w / h > 1;
    const vw = wide ? Math.max(1300, 860 * w / h) : 660;
    const vh = vw * h / w;
    const cx = STOPS[leg] + (STOPS[leg + 1] - STOPS[leg]) * t;
    const vx = cx - vw * (wide ? 0.68 : 0.5);
    const vy = 760 - vh * (wide ? 0.86 : 0.88);
    world.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);

    route.style.strokeDashoffset = 1 - k;
    bean.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${k * 1080})`);
    beanBody.style.fill = mix(TONES, leg, t);
    pin.style.backgroundColor = mix(SKIES, leg, t);
    sun.setAttribute('cx', vx + vw * 0.82);
    sun.setAttribute('cy', vy + vh * (wide ? 0.24 : 0.5) + p * 90);
    drum.setAttribute('transform', `rotate(${reduced ? 0 : u * 360} 110 -145)`);
    boat.setAttribute('transform', `rotate(${reduced ? 0 : Math.sin(u * 9) * 2.5})`);
    fill.style.transform = `scaleX(${p})`;

    const step = Math.round(leg + t);
    if (step !== current) {
      current = step;
      steps.forEach((li, i) => li.classList.toggle('on', i === step));
    }
  }

  const lenis = !reduced && window.Lenis ? new window.Lenis({ lerp: 0.09 }) : null;
  const loop = (time) => { lenis?.raf(time); render(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!lenis || !target) return;
    e.preventDefault();
    lenis.scrollTo(target);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }));

  const reveals = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) return reveals.forEach((el) => el.classList.add('is-in'));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  reveals.forEach((el) => io.observe(el));
})();
