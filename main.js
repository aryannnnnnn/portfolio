/* ============================================================
   THE WIRED — boot · world toggle · typed · NAVI persona console
   ============================================================ */

// ---------- world toggle (wired ⇄ real) ----------
const CORE_COLOR = { wired: [0.18, 0.89, 0.84], real: [0.60, 0.23, 0.16] };
function applyWorld(mode) {
  document.documentElement.setAttribute('data-theme', mode);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = mode === 'real' ? '↔ the wired' : '↔ real world';
  const cap = document.getElementById('glCap');
  if (cap) cap.textContent = mode === 'real' ? '// present day, present time' : '// navi.core — signal live';
  if (window.HeroGL) { window.HeroGL.setColor(CORE_COLOR[mode]); window.HeroGL.setGlitch(mode === 'wired'); }
  document.body.classList.toggle('real-world', mode === 'real');
  try { localStorage.setItem('world', mode); } catch (e) {}
}
(function initWorld() {
  let saved;
  try { saved = localStorage.getItem('world'); } catch (e) {}
  applyWorld(saved || 'wired');
  const btn = document.getElementById('themeToggle');
  if (btn) btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'real' ? 'wired' : 'real';
    crossWorld(next);
  });
})();

// ---------- world-crossing transition (CRT power-cycle) ----------
const _cut = document.createElement('div');
_cut.className = 'crt-cut'; _cut.setAttribute('aria-hidden', 'true');
document.body.appendChild(_cut);
function crossWorld(mode) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { applyWorld(mode); return; }
  if (window.WiredAudio) try { window.WiredAudio.glitch(); } catch (e) {}
  _cut.classList.remove('go'); void _cut.offsetWidth; _cut.classList.add('go');
  setTimeout(() => applyWorld(mode), 160);          // swap while screen is "off"
  setTimeout(() => _cut.classList.remove('go'), 560);
}
window.crossWorld = crossWorld;

// ---------- boot: world-aware loading screen ----------
(function boot() {
  const el = document.getElementById('boot');
  const log = document.getElementById('bootLog');
  const bar = document.getElementById('bootBar');
  const pct = document.getElementById('bootPct');
  const head = document.getElementById('bootHead');
  const skip = document.getElementById('bootSkip');
  if (!el) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { el.style.display = 'none'; return; }

  const world = document.documentElement.getAttribute('data-theme') === 'real' ? 'real' : 'wired';
  let seen = false;
  try { seen = localStorage.getItem('booted') === '1'; } catch (e) {}

  const CONTENT = {
    wired: {
      head: 'CONNECTING TO THE WIRED',
      full: [
        'establishing connection to the wired ...',
        'handshake  ::  0xNAVI  <-->  you',
        '',
        'protocol 7 layer ... ok',
        'routing through node [yourname.dev] ... ok',
        '!! packet loss detected — rerouting',
        'decrypting persona ... ok',
        'loading NAVI ...',
        '',
        'no matter where you go, everyone is connected.',
        '> you are now on the wired.',
      ],
      quick: ['reconnecting to the wired ...', 'link 0xNAVI ... ok', '> back on the wired.'],
    },
    real: {
      head: 'PRESENT DAY // PRESENT TIME',
      full: [
        'powering on ...',
        'crt warmup ... ok',
        '',
        'tuning signal ...',
        'acquiring picture ... ok',
        'loading memories ...',
        '',
        'hello. welcome back to the real world.',
        '> ready.',
      ],
      quick: ['powering on ...', 'signal ... ok', '> ready.'],
    },
  };

  const c = CONTENT[world];
  const lines = seen ? c.quick : c.full;
  head.textContent = c.head;
  if (world === 'wired' && window.Glitch) window.Glitch.scramble(head, c.head, 1.2);

  let done = false;
  const finish = () => {
    if (done) return; done = true;
    setBar(100);
    el.classList.add('done');
    setTimeout(() => { el.style.display = 'none'; }, 650);
    try { localStorage.setItem('booted', '1'); } catch (e) {}
  };

  function setBar(p) {
    bar.style.width = p + '%';
    const filled = Math.round(p / 100 * 12);
    pct.textContent = '█'.repeat(filled) + '░'.repeat(12 - filled) + ' ' + Math.round(p) + '%';
  }

  el.addEventListener('click', finish);
  skip.addEventListener('click', (e) => { e.stopPropagation(); finish(); });
  addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') finish(); });

  let i = 0, buf = '';
  setBar(0);
  (function step() {
    if (done) return;
    if (i >= lines.length) { setTimeout(finish, 500); return; }
    const line = lines[i++];
    const warn = line.startsWith('!!');
    buf += (warn ? `<span class="warn">${line}</span>` : line) + '\n';
    log.innerHTML = buf;
    // progress tracks lines; wired "packet loss" dips the bar then recovers
    const target = i / lines.length * 100;
    if (warn) { setBar(Math.max(0, target - 22)); setTimeout(() => !done && setBar(target), 220); }
    else setBar(target);
    setTimeout(step, 110 + (line === '' ? 10 : 100));
  })();
})();

// ---------- typed status ----------
(function typeStatus() {
  const el = document.getElementById('typed');
  if (!el) return;
  const phrases = [
    'building developer tools',
    'learning Go, Python, CI/CD',
    'shipping the corral codebase',
    'listening to the wired',
  ];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = phrases[0]; return; }
  let p = 0, i = 0, del = false;
  (function tick() {
    const w = phrases[p];
    el.textContent = del ? w.slice(0, i--) : w.slice(0, i++);
    let d = del ? 36 : 60;
    if (!del && i > w.length) { del = true; d = 1500; }
    else if (del && i < 0) { del = false; i = 0; p = (p + 1) % phrases.length; d = 300; }
    setTimeout(tick, d);
  })();
})();

// ---------- clock ----------
(function clock() {
  const el = document.getElementById('clock');
  if (!el) return;
  const pad = n => String(n).padStart(2, '0');
  const upd = () => { const d = new Date(); el.textContent = `LINK ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  upd(); setInterval(upd, 1000);
})();

// ---------- signal (motion) toggle ----------
(function motion() {
  const btn = document.getElementById('motionToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const calm = document.body.classList.toggle('calm');
    btn.textContent = calm ? 'quiet' : 'full';
  });
})();

// ---------- recruiter plain mode ----------
(function plain() {
  const btn = document.getElementById('plainToggle');
  if (!btn) return;
  const apply = (on) => {
    document.body.classList.toggle('plain', on);
    btn.textContent = on ? '⏮ full' : '⏭ plain';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    try { localStorage.setItem('plain', on ? '1' : '0'); } catch (e) {}
  };
  let saved = false;
  try { saved = localStorage.getItem('plain') === '1'; } catch (e) {}
  if (saved) apply(true);
  btn.addEventListener('click', () => apply(!document.body.classList.contains('plain')));
})();

// ---------- sound toggle ----------
(function sound() {
  const btn = document.getElementById('soundToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (!window.WiredAudio) return;
    const on = window.WiredAudio.toggle();
    btn.textContent = on ? '🔊 sound: on' : '🔇 sound: off';
    if (on) window.WiredAudio.boot();   // signature handshake on enable
  });
})();

// ---------- terminal button ----------
(function termBtn() {
  const btn = document.getElementById('termToggle');
  if (!btn) return;
  btn.addEventListener('click', () => window.WiredTerminal && window.WiredTerminal.toggle());
})();

// NAVI persona console now lives in navi.js
// world switching for other modules:
window.applyWorld = applyWorld;
