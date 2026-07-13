/* ============================================================
   Ambient — faint data-streams + drifting node-net + packet blips
   behind the content. Muted by quiet toggle / reduced-motion.
   ============================================================ */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.createElement('canvas');
  cv.className = 'ambient'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const HEX = '0123456789abcdef';
  const rnd = (a, b) => a + Math.random() * (b - a);

  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  let cols = [], nodes = [], blips = [];

  function build() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    // data-stream columns live in the outer margins beside the 1000px content
    const margin = Math.max(0, (W - 1000) / 2);
    cols = [];
    if (margin > 60) {
      const per = Math.min(4, Math.floor(margin / 40));
      for (const side of [0, 1]) for (let i = 0; i < per; i++) {
        const x = side === 0 ? rnd(12, margin - 20) : rnd(W - margin + 20, W - 12);
        cols.push({ x, y: rnd(-H, 0), speed: rnd(18, 46), gap: 15, chars: Math.floor(rnd(10, 26)) });
      }
    }
    nodes = Array.from({ length: 16 }, () => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-6, 6), vy: rnd(-6, 6) }));
  }
  new ResizeObserver(build).observe(cv); build();

  setInterval(() => { if (Math.random() < 0.5) blips.push({ y: rnd(0, H), x: 0, speed: rnd(500, 1100) }); }, 2600);

  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.body.classList.contains('calm')) { ctx.clearRect(0, 0, W, H); return; }
    if (t - last < 55) return; const dt = (t - last) / 1000; last = t;

    const real = document.documentElement.getAttribute('data-theme') === 'real';
    const c = real ? '154,82,56' : '47,227,214';
    ctx.clearRect(0, 0, W, H);

    // node net
    ctx.lineWidth = 1;
    for (const n of nodes) {
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 150) { ctx.strokeStyle = `rgba(${c},${(1 - d / 150) * 0.06})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    ctx.fillStyle = `rgba(${c},0.12)`;
    for (const n of nodes) ctx.fillRect(n.x - 1, n.y - 1, 2, 2);

    // data streams
    ctx.font = '11px "JetBrains Mono", monospace';
    for (const col of cols) {
      col.y += col.speed * dt;
      if (col.y > H + col.chars * col.gap) col.y = -rnd(0, H);
      for (let i = 0; i < col.chars; i++) {
        const yy = col.y - i * col.gap; if (yy < 0 || yy > H) continue;
        const a = i === 0 ? 0.22 : 0.10 * (1 - i / col.chars);
        ctx.fillStyle = `rgba(${c},${a})`;
        ctx.fillText(HEX[Math.floor(Math.random() * 16)], col.x, yy);
      }
    }

    // packet blips
    for (const bl of blips) { bl.x += bl.speed * dt; }
    blips = blips.filter(bl => bl.x < W + 60);
    for (const bl of blips) {
      const g = ctx.createLinearGradient(bl.x - 60, 0, bl.x, 0);
      g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},0.5)`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bl.x - 60, bl.y); ctx.lineTo(bl.x, bl.y); ctx.stroke();
    }
  }
  requestAnimationFrame(frame);
})();
