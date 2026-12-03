/* Page interactions: nav, reveals, tilt cards, counters, progress, loader. */

export function initUI() {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll progress + header state */
  const bar = document.querySelector('.progress span');
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    if (bar) bar.style.transform = `scaleX(${p})`;
    header?.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    root.classList.toggle('nav-open', !open);
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    toggle?.setAttribute('aria-expanded', 'false');
    root.classList.remove('nav-open');
  }));

  /* Active nav link */
  const links = new Map();
  nav?.querySelectorAll('a[href^="#"]').forEach(a => links.set(a.getAttribute('href').slice(1), a));
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.removeAttribute('aria-current'));
      links.get(e.target.id)?.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(s => sectionObs.observe(s));

  /* Reveal on scroll */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); revealObs.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -3% 0px', threshold: 0.05 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.setProperty('--d', `${(Number(el.dataset.delay) || 0) * 90}ms`);
    revealObs.observe(el);
  });

  /* Counters */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = Number(el.dataset.count);
      countObs.unobserve(el);
      if (reduce) { el.textContent = end; return; }
      const t0 = performance.now(), dur = 1600;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => countObs.observe(el));

  /* 3D tilt + glow cards */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
        card.style.setProperty('--ry', `${(x - 0.5) * 12}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Optional portrait: set data-photo on .portrait to an image path */
  document.querySelectorAll('.portrait[data-photo]').forEach(el => {
    const src = el.dataset.photo;
    if (!src) return;
    const img = new Image();
    img.alt = el.dataset.alt || '';
    img.decoding = 'async';
    img.onload = () => { el.classList.add('has-photo'); el.prepend(img); };
    img.src = src;
  });

  /* Copy email */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const label = btn.querySelector('.copy-label');
        if (label) {
          const prev = label.textContent;
          label.textContent = 'Copied';
          setTimeout(() => { label.textContent = prev; }, 1600);
        }
      } catch (_) { /* clipboard unavailable: the mailto link still works */ }
    });
  });

  /* EA Ship: hovering or selecting a deck shows its explanation */
  const shipInfo = document.querySelector('.ship-info');
  const decks = document.querySelectorAll('.ship [data-deck]');
  const showDeck = el => {
    if (!shipInfo) return;
    decks.forEach(d => d.classList.toggle('is-active', d === el));
    shipInfo.querySelector('h3').textContent = el.dataset.deck;
    shipInfo.querySelector('p').textContent = el.dataset.info;
  };
  decks.forEach(d => {
    d.setAttribute('tabindex', '0');
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', d.dataset.deck);
    d.addEventListener('pointerenter', () => showDeck(d));
    d.addEventListener('focus', () => showDeck(d));
    d.addEventListener('click', () => showDeck(d));
  });

  /* Year */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}

export function hideLoader() {
  const loader = document.querySelector('.loader');
  if (!loader || loader.classList.contains('is-done')) return;
  loader.classList.add('is-done');
  document.documentElement.classList.add('is-ready');
  setTimeout(() => loader.remove(), 900);
}
