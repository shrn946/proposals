(() => {
  document.documentElement.classList.add('js');

  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  const outside = [document.getElementById('main'), document.querySelector('.footer'), document.querySelector('.bar')];
  const setMenu = open => {
    nav.style.setProperty('--top', document.querySelector('.header').getBoundingClientRect().bottom + 'px');
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.firstElementChild.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    outside.forEach(el => { el.inert = open; });
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); btn.focus(); }
  });
  matchMedia('(min-width: 1101px)').addEventListener('change', () => setMenu(false));

  // Current section in the navigation
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => spy.observe(document.querySelector(a.hash)));

  // Gallery lightbox
  const box = document.querySelector('.lightbox');
  const big = box.querySelector('img');
  const shots = [...document.querySelectorAll('.shot')];
  let index = 0;
  const show = i => {
    index = (i + shots.length) % shots.length;
    big.src = shots[index].dataset.full;
    big.alt = shots[index].querySelector('img').alt;
  };
  shots.forEach((s, i) => s.addEventListener('click', () => { show(i); box.showModal(); }));
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('[data-close]')) box.close();
    const step = e.target.closest('[data-step]');
    if (step) show(index + Number(step.dataset.step));
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  let startX = null;
  big.addEventListener('pointerdown', e => { startX = e.clientX; });
  big.addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 40) show(index + (e.clientX < startX ? 1 : -1));
    startX = null;
  });

  // Motion (the page is complete without it)
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.hero__copy > *', { y: 28, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out' });
    gsap.from('.hero__media img', { scale: 1.06, duration: 1.6, ease: 'power2.out' });
    gsap.utils.toArray('h2, .signature__line').filter(el => !el.closest('.footer')).forEach(el =>
      gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    gsap.utils.toArray('.reveal-img').forEach(el => {
      gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      gsap.fromTo(el.querySelector('img'), { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.menu li', { y: 24, opacity: 0, duration: .6, stagger: .08, scrollTrigger: { trigger: '.menu', start: 'top 80%', once: true } });
  });
})();
