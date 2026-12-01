// Shared motion for the Valoria concept pages: scroll reveals, header state,
// soft parallax and a statement whose words light up as it scrolls by.
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reveals */
  const revealables = [...document.querySelectorAll('[data-reveal], [data-lines]')];
  if (reduced || !('IntersectionObserver' in window)) {
    revealables.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(el => io.observe(el));
  }

  /* Statement words */
  const statements = [...document.querySelectorAll('[data-words]')];
  statements.forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = word;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  const header = document.querySelector('.site-head');
  const parallax = reduced ? [] : [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    if (header) header.classList.toggle('is-scrolled', scrollY > 12);
    parallax.forEach(el => {
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const offset = (rect.top + rect.height / 2 - vh / 2) * parseFloat(el.dataset.parallax || 0.1);
      el.style.transform = `translate3d(0,${offset.toFixed(1)}px,0)`;
    });
    statements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height + vh * 0.35)));
      const words = el.querySelectorAll('.w');
      const lit = reduced ? words.length : Math.round(progress * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    });
  }
  const schedule = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
})();
