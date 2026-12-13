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
    // Hero text: letters rise out of a mask, then a line draws under "beautiful"
    const title = document.querySelector('.hero h1');
    const original = title.innerHTML;
    title.setAttribute('aria-label', title.textContent);
    const split = node => [...node.childNodes].forEach(child => {
      if (child.nodeType !== 3) return split(child);
      const parts = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).filter(Boolean).forEach(text => {
        if (!text.trim()) return parts.append(' ');
        const word = document.createElement('span');
        word.className = 'word';
        word.setAttribute('aria-hidden', 'true');
        [...text].forEach(ch => {
          const letter = document.createElement('span');
          letter.className = 'char';
          letter.textContent = ch;
          word.append(letter);
        });
        parts.append(word);
      });
      child.replaceWith(parts);
    });
    split(title);
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.hero .eyebrow', { opacity: 0, letterSpacing: '.6em', duration: 1.1 })
      .from('.hero .char', { yPercent: 125, rotate: 6, duration: 1, stagger: .035 }, .15)
      .fromTo('.hero h1 em', { backgroundSize: '0% 2px' }, { backgroundSize: '100% 2px', duration: .9, ease: 'power2.inOut' }, '-=.35')
      .from('.hero .lede, .hero .actions', { y: 24, opacity: 0, duration: .8, stagger: .14 }, '-=.9');
    gsap.from('.hero__media img', { scale: 1.06, duration: 1.6, ease: 'power2.out' });
    gsap.utils.toArray('h2, .signature__line').filter(el => !el.closest('.footer')).forEach(el =>
      gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    gsap.utils.toArray('.reveal-img').forEach(el => {
      gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      gsap.fromTo(el.querySelector('img'), { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.menu li', { y: 24, opacity: 0, duration: .6, stagger: .08, scrollTrigger: { trigger: '.menu', start: 'top 80%', once: true } });
    return () => { title.innerHTML = original; title.removeAttribute('aria-label'); };
  });
})();
