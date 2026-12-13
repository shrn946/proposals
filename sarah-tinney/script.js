/* Sarah Tinney homepage concept. Front-end demonstration only: no checkout, payment or email is connected. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { products, books } = JSON.parse($('#catalogue-data').textContent);
  const money = c => '$' + (c / 100).toFixed(2);

  /* ---------- cart ---------- */
  const KEY = 'st-demo-cart';
  const MAX = 99;
  let cart = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const [id, q] of Object.entries(saved)) if (products[id] && q > 0) cart[id] = Math.min(q | 0, MAX);
  } catch { /* storage unavailable: cart lasts for this visit */ }

  const thumb = p => p.img ? `<img src="assets/${p.img}.jpg" alt="">` : '<span class="pdf" aria-hidden="true">PDF</span>';

  function render() {
    const entries = Object.entries(cart);
    $('#cart-lines').innerHTML = entries.map(([id, q]) => {
      const p = products[id], name = `${p.title}, ${p.fmt}`;
      return `<li data-id="${id}"><span class="thumb">${thumb(p)}</span><div><b>${p.title}</b>
        <small>${p.fmt} · ${money(p.price)} each</small>
        <div class="qty"><button type="button" data-step="-1" aria-label="Decrease quantity of ${name}">−</button><span>${q}</span>
        <button type="button" data-step="1" aria-label="Increase quantity of ${name}">+</button>
        <button type="button" class="remove" data-remove aria-label="Remove ${name}">Remove</button></div></div></li>`;
    }).join('');
    const count = entries.reduce((n, [, q]) => n + q, 0);
    $('[data-count]').textContent = count;
    $('[data-open-cart]').setAttribute('aria-label', `Open cart, ${count} item${count === 1 ? '' : 's'}`);
    $('#subtotal').textContent = money(entries.reduce((n, [id, q]) => n + products[id].price * q, 0));
    $('#cart-empty').hidden = count > 0;
    $('#cart-foot').hidden = count === 0;
    $('#checkout-msg').textContent = '';
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    // A modal dialog sits in the top layer, so the toast has to live inside it to be seen.
    ($('dialog[open]') || document.body).append(t);
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function addToCart(ids) {
    ids.forEach(id => { cart[id] = Math.min((cart[id] || 0) + 1, MAX); });
    render();
    const p = products[ids[0]];
    toast(ids.length > 1 ? `${ids.length} items added to your cart` : `Added: ${p.title}, ${p.fmt}`);
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo('[data-count]', { scale: 1.6 }, { scale: 1, duration: .5, ease: 'back.out(2)' });
    }
  }

  $('#cart-lines').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const id = b.closest('li').dataset.id;
    const step = b.dataset.step;
    if (b.hasAttribute('data-remove')) delete cart[id];
    else {
      cart[id] = Math.min(cart[id] + Number(step), MAX);
      if (cart[id] < 1) delete cart[id];
    }
    render();
    // keep keyboard focus inside the drawer after the list is rebuilt
    const next = step && $(`#cart-lines li[data-id="${id}"] [data-step="${step}"]`);
    (next || $('#cart [data-close]')).focus();
  });
  $('#checkout').addEventListener('click', () => {
    $('#checkout-msg').textContent = 'This is a design demo. Checkout is not connected, so no order is placed.';
  });

  /* ---------- preview modal ---------- */
  function preview(key) {
    const b = books[key];
    const img = $('#p-img');
    img.src = `assets/${b.img}.jpg`;
    img.alt = `${b.t} book cover`;
    $('#p-title').textContent = b.t;
    $('#p-meta').textContent = `${b.sub} · ${b.age}`;
    $('#p-desc').textContent = b.d;
    $('#p-link').href = products[b.ids[0]].url;
    $('#p-formats').innerHTML = b.ids.map(id => {
      const p = products[id];
      const label = p.title === b.t ? p.fmt : `Activity book, ${p.fmt}`;
      return `<li><span>${label} · <b>${money(p.price)}</b></span><button type="button" class="btn btn-small" data-add="${id}" aria-label="Add ${p.title}, ${p.fmt}">Add</button></li>`;
    }).join('');
    $('#preview').showModal();
  }

  /* ---------- delegated actions ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) return addToCart(add.dataset.add.split(','));
    const sel = t.closest('[data-add-selected]');
    if (sel) return addToCart([$(`input[name="${sel.dataset.addSelected}"]:checked`).value]);
    const pv = t.closest('[data-preview]');
    if (pv) return preview(pv.dataset.preview);
    if (t.closest('[data-open-cart]')) return $('#cart').showModal();
    if (t.closest('[data-open-menu]')) return $('#menu').showModal();
    const close = t.closest('[data-close]');
    if (close) {
      close.closest('dialog').close();
      if (close.dataset.go) $(close.dataset.go).scrollIntoView();
      return;
    }
    if (t.tagName === 'DIALOG') return t.close(); // backdrop
    const menuLink = t.closest('#menu a');
    if (menuLink) {
      e.preventDefault();
      $('#menu').close();
      $(menuLink.hash).scrollIntoView();
      history.pushState(null, '', menuLink.hash);
    }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches) $('#menu').close(); });

  /* ---------- filters ---------- */
  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const items = $$('.catalogue li');
    items.forEach(li => { li.hidden = f !== 'all' && !li.dataset.tags.split(' ').includes(f); });
    const shown = items.filter(li => !li.hidden);
    $('#filter-status').textContent = `${shown.length} products shown`;
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(shown, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, stagger: .025, ease: 'power3.out', overwrite: true });
    }
    window.ScrollTrigger?.refresh();
  }));

  /* ---------- form validation ---------- */
  $('#signup').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#email'), msg = $('#email-msg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    input.setAttribute('aria-invalid', String(!ok));
    msg.classList.toggle('error', !ok);
    msg.textContent = ok
      ? 'That address looks good. This is a demo, so nothing was sent or stored.'
      : 'Enter an email address like name@example.com.';
    if (ok) e.target.reset(); else input.focus();
  });

  /* ---------- header ---------- */
  const header = $('.header');
  const onScroll = () => header.classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  render();

  /* ---------- motion (optional: the page is complete without it) ---------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('h1 .line > span', { yPercent: 110, duration: 1.1, stagger: .12 })
      .from('[data-hero]', { y: 24, opacity: 0, duration: .8, stagger: .1 }, .25)
      .from('.shelf .b', { y: 70, opacity: 0, scale: .94, duration: 1.1, stagger: .12 }, .2);

    gsap.utils.toArray('[data-reveal]').forEach(el => {
      gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    // parallax drifts the whole picture, so no part of it is ever cropped
    gsap.utils.toArray('[data-parallax]').forEach(img => {
      gsap.fromTo(img, { y: 16 }, { y: -16, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const offs = $$('.magnetic').map(el => {
      const x = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3.out' });
      const move = e => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * .2);
        y((e.clientY - r.top - r.height / 2) * .3);
      };
      const leave = () => { x(0); y(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
    });
    return () => offs.forEach(off => off());
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
