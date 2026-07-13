/* ============================================================
   Choreography — reveal-on-scroll + stagger + depth descent.
   ============================================================ */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mark elements to reveal; stagger grouped children
  const solo = ['.sec-label', '.sec-title', '.hero-content > *', '.scan', '.gl', '.timeline li', '.contact-sub', '.contact .hero-actions'];
  solo.forEach(sel => document.querySelectorAll(sel).forEach(el => el.classList.add('reveal')));
  const groups = ['.cards', '.proj-grid', '.skill-rows'];
  groups.forEach(sel => document.querySelectorAll(sel).forEach(g => {
    [...g.children].forEach((c, i) => { c.classList.add('reveal'); c.style.setProperty('--d', (i * 70) + 'ms'); });
  }));

  if (reduce) { document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')); }
  else {
    // scroll-line reveal: anything whose top passes 88% of the viewport reveals.
    // robust against fast/programmatic scroll (nothing can stay stuck hidden).
    let pending = [...document.querySelectorAll('.reveal')];
    let ticking = false;
    function check() {
      ticking = false;
      const line = innerHeight * 0.92;
      const atBottom = scrollY + innerHeight >= document.body.scrollHeight - 4;   // page can't scroll further
      pending = pending.filter(el => {
        if (atBottom || el.getBoundingClientRect().top < line) { el.classList.add('in'); return false; }
        return true;
      });
      if (!pending.length) removeEventListener('scroll', onScroll);
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } };
    addEventListener('scroll', onScroll, { passive: true });
    check();
  }

  // depth: 0 at top → 1 at bottom. deeper = more scanline + colder vignette.
  if (!reduce) {
    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const max = document.body.scrollHeight - innerHeight;
      const d = max > 0 ? Math.min(1, scrollY / max) : 0;
      document.body.style.setProperty('--depth', d.toFixed(3));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }
})();
