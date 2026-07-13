/* ============================================================
   NAVI context menu — replaces the browser right-click menu with
   on-brand, functional actions. Shift+right-click = native menu.
   ============================================================ */
(function () {
  const menu = document.createElement('div');
  menu.className = 'ctx'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-hidden', 'true');
  document.body.appendChild(menu);

  const otherWorld = () => document.documentElement.getAttribute('data-theme') === 'real' ? 'wired' : 'real';
  const sel = () => (getSelection ? String(getSelection()).trim() : '');

  function copySel() {
    const s = sel(); if (!s) return;
    if (navigator.clipboard) navigator.clipboard.writeText(s).catch(() => {});
    else { try { document.execCommand('copy'); } catch (e) {} }
    if (window.NAVI) window.NAVI.say('copied. take it with you.');
  }

  const naviHere = () => document.documentElement.getAttribute('data-theme') !== 'real' && !document.body.classList.contains('plain');
  const items = () => [
    { label: 'copy', k: '⌘C', act: copySel, dis: !sel() },
    naviHere() && { label: 'talk to navi', k: '', act: () => { const i = document.getElementById('consoleInput'); if (i) i.focus(); } },
    { label: 'open terminal', k: '`', act: () => window.WiredTerminal && window.WiredTerminal.open() },
    { sep: true },
    { label: 'switch world', k: '', act: () => (window.crossWorld || window.applyWorld)(otherWorld()) },
    { label: 'plain view', k: '', act: () => { const b = document.getElementById('plainToggle'); if (b) b.click(); } },
    { label: 'toggle sound', k: '', act: () => { const b = document.getElementById('soundToggle'); if (b) b.click(); } },
    naviHere() && { sep: true },
    naviHere() && { label: 'trace this signal', k: '', act: () => window.NAVI && window.NAVI.trace() },
  ].filter(Boolean);

  function build() {
    menu.innerHTML = '<div class="ctx-head">NAVI // signal menu</div>';
    items().forEach(it => {
      if (it.sep) { const s = document.createElement('div'); s.className = 'ctx-sep'; menu.appendChild(s); return; }
      const el = document.createElement('div');
      el.className = 'ctx-item'; el.setAttribute('role', 'menuitem');
      if (it.dis) el.setAttribute('aria-disabled', 'true');
      el.innerHTML = `<span>${it.label}</span><span class="k">${it.k || ''}</span>`;
      el.addEventListener('click', () => { close(); it.act(); });
      menu.appendChild(el);
    });
  }

  let open = false;
  function show(x, y) {
    build();
    menu.classList.add('show'); menu.setAttribute('aria-hidden', 'false'); open = true;
    const r = menu.getBoundingClientRect();
    const px = Math.min(x, innerWidth - r.width - 8);
    const py = Math.min(y, innerHeight - r.height - 8);
    menu.style.left = px + 'px'; menu.style.top = py + 'px';
  }
  function close() { if (!open) return; open = false; menu.classList.remove('show'); menu.setAttribute('aria-hidden', 'true'); }

  addEventListener('contextmenu', (e) => {
    if (e.shiftKey) return;                                          // fallback: native menu
    if (document.body.classList.contains('plain')) return;          // plain/recruiter view → native menu
    if (window.WiredTerminal && window.WiredTerminal.isOpen()) return;
    e.preventDefault();
    if (window.WiredAudio) try { window.WiredAudio.glitch(); } catch (err) {}
    show(e.clientX, e.clientY);
  });
  addEventListener('click', (e) => { if (!menu.contains(e.target)) close(); });
  addEventListener('scroll', close, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  addEventListener('resize', close);
})();
