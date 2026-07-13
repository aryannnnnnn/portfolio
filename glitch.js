/* ============================================================
   THE WIRED — glitch effects: text-scramble decode + bursts
   ============================================================ */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01アイウエオカキabc▓▒░█';

  // ---------- scramble/decode a single element to its target text ----------
  function scramble(el, text, speed = 1) {
    // no scramble in the real world (or reduced-motion) — text just appears
    if (reduce || document.documentElement.getAttribute('data-theme') === 'real') {
      cancelAnimationFrame(el._raf); el.textContent = text; el._animating = false; return;
    }
    const from = el.textContent;
    const len = Math.max(from.length, text.length);
    let frame = 0;
    const queue = [];
    for (let i = 0; i < len; i++) {
      const start = Math.floor(Math.random() * 12 / speed);
      const end = start + Math.floor(Math.random() * 12 / speed) + 4;
      queue.push({ to: text[i] || '', start, end, ch: '' });
    }
    cancelAnimationFrame(el._raf);
    el._animating = true;
    const esc = (c) => c === '<' ? '&lt;' : c === '&' ? '&amp;' : c;
    (function run() {
      if (document.documentElement.getAttribute('data-theme') === 'real') { el.textContent = text; el._animating = false; return; } // crossed into real → settle now
      let out = '', done = 0;
      // every char is its own span → identical box model each frame → constant width (no layout jitter)
      for (const q of queue) {
        if (!q.to) continue;
        if (frame >= q.end) { done++; out += `<span>${esc(q.to)}</span>`; }
        else if (frame >= q.start) {
          if (!q.ch || Math.random() < 0.32) q.ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          out += `<span class="gx">${esc(q.ch)}</span>`;
        } else out += `<span style="opacity:0">${esc(q.to)}</span>`;
      }
      el.innerHTML = out;
      if (done < queue.length) { frame++; el._raf = requestAnimationFrame(run); }
      else { el.textContent = text; el._animating = false; }
    })();
  }

  // ---------- decode headings once when scrolled into view ----------
  const heads = document.querySelectorAll('.sec-title[data-scramble], .name[data-scramble]');
  const io = new IntersectionObserver((ents) => {
    ents.forEach(e => {
      if (!e.isIntersecting || e.target._decoded) return;
      e.target._decoded = true;
      const t = e.target.getAttribute('data-text') || e.target.textContent.replace('.', '');
      // strip trailing dot span handling: use data-text if present
      scramble(e.target, t);
      io.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  heads.forEach(h => io.observe(h));

  // ---------- hover-decode nav links only (buttons stay width-stable) ----------
  document.querySelectorAll('.nav-links a[data-scramble]').forEach(el => {
    const label = el.textContent;
    el.addEventListener('pointerenter', () => { if (!el._animating) scramble(el, label, 1.6); });
  });

  // ---------- random full-screen glitch burst ----------
  if (!reduce) {
    const burst = document.createElement('div');
    burst.style.cssText = 'position:fixed;inset:0;z-index:950;pointer-events:none;opacity:0;mix-blend-mode:screen;';
    document.body.appendChild(burst);
    let seed = 1337;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    (function tick() {
      const wait = 3500 + rnd() * 6000;
      setTimeout(() => {
        if (document.documentElement.getAttribute('data-theme') === 'real') { tick(); return; } // no glitch in the real world
        const y = Math.floor(rnd() * 90);
        const h = 2 + rnd() * 5;
        const dx = (rnd() - 0.5) * 30;
        burst.style.background =
          `linear-gradient(transparent ${y}%, rgba(47,227,214,.5) ${y}%, rgba(255,46,110,.5) ${y + h}%, transparent ${y + h}%)`;
        burst.style.transform = `translateX(${dx}px)`;
        burst.style.opacity = '1';
        document.body.style.transform = `translateX(${dx * 0.15}px)`;
        setTimeout(() => { burst.style.opacity = '0'; document.body.style.transform = ''; }, 90);
        tick();
      }, wait);
    })();
  }

  window.Glitch = { scramble };
})();
