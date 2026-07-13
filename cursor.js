/* ============================================================
   Wired cursor — reticle + coordinate/layer readout + trail.
   Desktop + fine-pointer only. Calm dot in the real world.
   ============================================================ */
(function () {
  if (!matchMedia('(pointer:fine)').matches) return;         // no touch
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ret = document.createElement('div'); ret.className = 'cur-ret'; ret.setAttribute('aria-hidden', 'true');
  ret.innerHTML = '<i></i>';
  const trail = document.createElement('div'); trail.className = 'cur-trail'; trail.setAttribute('aria-hidden', 'true');
  const read = document.createElement('div'); read.className = 'cur-read'; read.setAttribute('aria-hidden', 'true');
  document.body.append(trail, ret, read);
  document.body.classList.add('cursor-on');

  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, hover = false;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    ret.style.transform = `translate(${x}px,${y}px)`;
    read.style.transform = `translate(${x}px,${y}px)`;
    const t = e.target;
    const h = !!(t && t.closest && t.closest('a,button,input,.card,.proj,.skill-chips span,.ico'));
    if (h !== hover) { hover = h; ret.classList.toggle('hot', h); }
  }, { passive: true });
  addEventListener('pointerdown', () => ret.classList.add('down'));
  addEventListener('pointerup', () => ret.classList.remove('down'));
  addEventListener('mouseleave', () => { ret.style.opacity = trail.style.opacity = read.style.opacity = '0'; });
  addEventListener('mouseenter', () => { ret.style.opacity = trail.style.opacity = read.style.opacity = ''; });

  function frame() {
    tx += (x - tx) * 0.18; ty += (y - ty) * 0.18;
    trail.style.transform = `translate(${tx}px,${ty}px)`;
    read.textContent = `x:${String(Math.round(x)).padStart(4, '0')} y:${String(Math.round(y)).padStart(4, '0')}`;
    requestAnimationFrame(frame);
  }
  if (reduce) { trail.style.display = 'none'; read.style.display = 'none'; addEventListener('pointermove', (e) => { ret.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }); }
  else frame();
})();
