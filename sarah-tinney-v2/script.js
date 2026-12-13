/* Concept demo only: no checkout, payment or email service is connected. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const products = JSON.parse($('#data').textContent);
  const money = c => '$' + (c / 100).toFixed(2);

  /* bag */
  const KEY = 'st-v2-bag';
  const bag = $('#bag');
  let lines = {};
  try {
    for (const [id, q] of Object.entries(JSON.parse(localStorage.getItem(KEY)) || {}))
      if (products[id] && q > 0) lines[id] = Math.min(q | 0, 99);
  } catch { /* no storage: the bag lasts for this visit */ }

  function render() {
    const all = Object.entries(lines);
    $('#bag-lines').innerHTML = all.map(([id, q]) => {
      const p = products[id], name = `${p.title}, ${p.fmt}`;
      return `<li data-id="${id}"><b>${p.title}</b><br>${p.fmt}, ${money(p.price)} each
        <div class="qty"><button type="button" data-step="-1" aria-label="One fewer ${name}">−</button><span>${q}</span>
        <button type="button" data-step="1" aria-label="One more ${name}">+</button>
        <button type="button" class="remove" data-remove aria-label="Remove ${name}">Remove</button></div></li>`;
    }).join('');
    $('[data-count]').textContent = all.reduce((n, [, q]) => n + q, 0);
    $('#subtotal').textContent = money(all.reduce((n, [id, q]) => n + products[id].price * q, 0));
    $('#bag-empty').hidden = all.length > 0;
    $('#bag-foot').hidden = all.length === 0;
    $('#checkout-msg').textContent = '';
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }

  let timer;
  function add(ids) {
    ids.forEach(id => { lines[id] = Math.min((lines[id] || 0) + 1, 99); });
    render();
    const toast = $('#toast'), p = products[ids[0]];
    toast.textContent = ids.length > 1 ? `${ids.length} items are in your bag` : `In your bag: ${p.title}, ${p.fmt}`;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.textContent = ''; }, 2600);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) add(b.dataset.add.split(','));
  });
  $('#bag-btn').addEventListener('click', () => bag.showModal());
  bag.addEventListener('click', e => {
    if (e.target === bag || e.target.closest('[data-close]')) return bag.close();
    const b = e.target.closest('#bag-lines button');
    if (!b) return;
    const id = b.closest('li').dataset.id, step = b.dataset.step;
    if (step) lines[id] = Math.min(lines[id] + Number(step), 99);
    if (!step || lines[id] < 1) delete lines[id];
    render();
    ($(`li[data-id="${id}"] [data-step="${step}"]`, bag) || $('[data-close]', bag)).focus();
  });
  $('#checkout').addEventListener('click', () => {
    $('#checkout-msg').textContent = 'This is a design demo. No order is placed.';
  });

  /* menu */
  const menuBtn = $('#menu-btn'), nav = $('#nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* Jack contents: tabs with arrow keys */
  const tabs = $$('[role="tab"]');
  function select(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
  select(tabs[0]);

  /* order list filters */
  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    let shown = 0;
    $$('.group').forEach(g => {
      let n = 0;
      $$('li', g).forEach(li => {
        const on = f === 'all' || (f === 'digital' ? li.dataset.digital === '1' : g.dataset.group === f);
        li.hidden = !on;
        if (on) n++;
      });
      g.hidden = n === 0;
      shown += n;
    });
    $('#filter-status').textContent = `${shown} items shown`;
  }));

  /* signup */
  $('#signup').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#email'), msg = $('#email-msg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    input.setAttribute('aria-invalid', String(!ok));
    msg.classList.toggle('error', !ok);
    msg.textContent = ok ? 'That address looks good. This is a demo, so nothing was sent.' : 'Enter an email address like name@example.com.';
    if (ok) e.target.reset(); else input.focus();
  });

  /* hover a title: its letters ripple and the cover appears beside the pointer (mouse and keyboard only) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const peek = new Image();
    peek.className = 'peek';
    peek.alt = '';
    document.body.append(peek);

    const place = (x, y) => {
      const w = peek.offsetWidth, h = peek.offsetHeight;
      const left = x + 28 + w > innerWidth - 12 ? x - w - 28 : x + 28;
      peek.style.left = Math.max(12, left) + 'px';
      peek.style.top = Math.min(Math.max(12, y - h / 2), innerHeight - h - 12) + 'px';
    };
    const hide = () => peek.classList.remove('on');

    // letters for the ripple; screen readers still get one unbroken title
    const split = node => {
      const text = node.textContent.trim();
      const full = document.createElement('span');
      full.className = 'sr';
      full.textContent = text;
      const shown = document.createElement('span');
      shown.setAttribute('aria-hidden', 'true');
      let i = 0;
      text.split(' ').forEach((word, n) => {
        const w = document.createElement('span');
        w.className = 'w';
        for (const ch of word) {
          const c = document.createElement('span');
          c.className = 'ch';
          c.style.setProperty('--i', i++);
          c.textContent = ch;
          w.append(c);
        }
        if (n) shown.append(' ');
        shown.append(w);
      });
      const box = document.createElement('span');
      box.className = 'ripple';
      box.append(full, shown);
      node.replaceWith(box);
    };

    const targets = [
      ...tabs.map(t => [t, t.getAttribute('aria-controls').slice(2) + '-cover']),
      ...$$('.group li').map(li => [$('a', li), products[$('[data-add]', li).dataset.add].img])
    ];
    targets.forEach(([el, img]) => {
      split(el.firstChild);
      if (!img) return; // printables without a cover only ripple
      const src = `assets/${img}.jpg`;
      const show = (x, y) => {
        if (peek.getAttribute('src') !== src) peek.src = src;
        peek.classList.add('on');
        peek.decode().then(() => place(x, y)).catch(hide);
      };
      el.addEventListener('pointerenter', e => show(e.clientX, e.clientY));
      el.addEventListener('pointermove', e => place(e.clientX, e.clientY));
      el.addEventListener('pointerleave', hide);
      el.addEventListener('focus', () => {
        if (!el.matches(':focus-visible')) return;
        const r = el.firstElementChild.getBoundingClientRect();
        show(r.right, r.top + r.height / 2);
      });
      el.addEventListener('blur', hide);
    });
    addEventListener('scroll', hide, { passive: true });
  }

  render();
})();

// Headline: letters bounce in a repeating wave
(() => {
  const title = document.querySelector('.cover h1');
  if (!title || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  title.setAttribute('aria-label', title.textContent);
  let i = 0;
  const split = node => [...node.childNodes].forEach(child => {
    if (child.nodeType !== 3) { child.setAttribute('aria-hidden', 'true'); return split(child); }
    const parts = document.createDocumentFragment();
    child.textContent.split(/(\s+)/).filter(Boolean).forEach(text => {
      if (!text.trim()) return parts.append(' ');
      const word = document.createElement('span');
      word.className = 'hop-word';
      [...text].forEach(ch => {
        const letter = document.createElement('span');
        letter.className = 'hop';
        letter.style.setProperty('--n', i++);
        letter.textContent = ch;
        word.append(letter);
      });
      parts.append(word);
    });
    child.replaceWith(parts);
  });
  split(title);
})();
