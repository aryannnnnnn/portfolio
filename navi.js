/* ============================================================
   NAVI — the persona. console + scroll reactions + idle whispers
   + return-visitor memory + connection meter.
   Auto-messages are throttled, deduped, capped, and muted by
   the "signal: quiet" toggle (body.calm). User commands always answer.
   ============================================================ */
(function () {
  const out = document.getElementById('consoleOut');
  const input = document.getElementById('consoleInput');
  const meterEl = document.getElementById('naviMeter');
  if (!out || !input) return;

  const store = {
    get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const isWired = () => document.documentElement.getAttribute('data-theme') !== 'real';
  const isQuiet = () => document.body.classList.contains('calm');
  const naviVisible = () => isWired() && !document.body.classList.contains('plain');  // console only in the wired
  const snd = (m) => { if (window.WiredAudio) try { window.WiredAudio[m](); } catch (e) {} };

  // ---------- output (with cap so it never grows unbounded) ----------
  function trim() { while (out.childElementCount > 24) out.removeChild(out.firstChild); }
  function echo(t) { const p = document.createElement('p'); p.className = 'echo'; p.textContent = t; out.appendChild(p); trim(); out.scrollTop = out.scrollHeight; }
  function say(t, quiet) {
    const p = document.createElement('p'); p.className = 'navi'; out.appendChild(p); trim();
    if (isWired() && window.Glitch) window.Glitch.scramble(p, 'navi> ' + t, 1.8);
    else p.textContent = 'navi> ' + t;
    if (!quiet) snd('navi');
    out.scrollTop = out.scrollHeight;
  }

  // auto-messages: skip if quiet, dedupe, 8s global cooldown
  let lastAuto = 0, lastText = '';
  function autoSay(t) {
    if (isQuiet() || !naviVisible()) return;   // she doesn't speak into a hidden/real-world console
    const now = Date.now();
    if (t === lastText || now - lastAuto < 8000) return;
    lastAuto = now; lastText = t; say(t);
  }

  // ---------- connection meter ----------
  let meter = parseInt(store.get('naviMeter', '0'), 10) || 0;
  const METER_LINES = { 40: 'signal clearer.', 80: 'link steady.', 100: 'fully connected.' };
  function renderMeter() {
    if (!meterEl) return;
    const f = Math.round(meter / 100 * 10);
    meterEl.textContent = '· link ' + '▓'.repeat(f) + '░'.repeat(10 - f) + ' ' + meter + '%';
  }
  function bump(n) {
    const prev = meter; meter = Math.min(100, meter + n);
    store.set('naviMeter', meter); renderMeter();
    for (const th in METER_LINES) if (prev < th && meter >= th) autoSay(METER_LINES[th]);
  }
  renderMeter();

  // ---------- name memory ----------
  let name = store.get('naviName', '');

  // ---------- command routing ----------
  const jump = id => { const el = document.getElementById(id); if (el) el.scrollIntoView(); };
  const cmds = {
    help: () => 'try: about · projects · experience · skills · contact · world · terminal · clear. (mute me: signal toggle, footer)',
    about: () => { jump('about'); return 'about.txt — see above.'; },
    projects: () => { jump('projects'); return 'projects. the trace.'; },
    experience: () => { jump('experience'); return 'memory.dump.'; },
    skills: () => { jump('skills'); return 'protocols.'; },
    stack: () => 'Go · Python · TypeScript · React · Docker · CI/CD · AWS',
    contact: () => { jump('contact'); return 'channel open. you@example.com.'; },
    resume: () => { location.href = '/resume.pdf'; return 'exporting resume.pdf.'; },
    world: () => { const n = isWired() ? 'real' : 'wired'; (window.crossWorld || window.applyWorld)(n); return 'world → ' + n + '.'; },
    terminal: () => { window.WiredTerminal && window.WiredTerminal.open(); return 'shell open. ` to leave.'; },
    who: () => 'i am navi. i run this machine.',
    whoami: () => name ? `you're ${name}.` : 'a signal passing through. tell me: "iam <name>".',
    lain: () => { snd('glitch'); return "let's all love lain."; },
    hello: () => name ? `hello, ${name}.` : 'hello.',
    sudo: () => 'you already have access. that\'s the point.',
    exit: () => 'log off whenever. i\'ll be here.',
    clear: () => { out.innerHTML = ''; return null; },
    meter: () => `link at ${meter}%.`,
    trace: () => { trace(); return null; },
  };

  // a real (client-side, private) trace of the visitor — never leaves the machine
  function trace() {
    const ua = navigator.userAgent;
    const eng = /firefox/i.test(ua) ? 'gecko' : /edg/i.test(ua) ? 'edge' : /chrome/i.test(ua) ? 'blink' : /safari/i.test(ua) ? 'webkit' : 'unknown';
    const os = /windows/i.test(ua) ? 'windows' : /mac/i.test(ua) ? 'macos' : /android/i.test(ua) ? 'android' : /iphone|ipad/i.test(ua) ? 'ios' : /linux/i.test(ua) ? 'linux' : 'unknown';
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || '??';
    const conn = (navigator.connection && navigator.connection.effectiveType) || 'unknown';
    const lines = [
      'trace initiated ...',
      `node   : ${eng} · ${os} · ${navigator.hardwareConcurrency || '?'} cores`,
      `screen : ${innerWidth}×${innerHeight} @${devicePixelRatio || 1}x · display ${screen.width}×${screen.height}`,
      `locale : ${navigator.language} · tz ${tz} · link ${conn}`,
      'i see you. don\'t worry — none of this left your machine.',
    ];
    lines.forEach((l, i) => setTimeout(() => say(l, i > 0), i * 260));
  }
  function route(raw) {
    const q = raw.toLowerCase().trim();
    if (cmds[q]) return cmds[q]();
    const iam = q.match(/^(iam|i am|my name is|call me)\s+(.+)$/);
    if (iam) { name = iam[2].trim().slice(0, 24); store.set('naviName', name); return `noted. hello, ${name}.`; }
    if (/\b(hire|hiring|job|role|work with|available)\b/.test(q)) { jump('contact'); return 'hiring? this way.'; }
    if (/\b(project|build|shipped|portfolio)\b/.test(q)) { jump('projects'); return 'the work. following the trace.'; }
    if (/\b(who are you|what are you|navi)\b/.test(q)) return cmds.who();
    if (/\b(hi|hey|hello|yo)\b/.test(q)) return cmds.hello();
    return `unknown signal: "${raw}". try 'help'.`;
  }
  window.NAVI = { say, route, bump, trace };

  // ---------- input ----------
  const history = []; let hIdx = -1;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx < history.length - 1) input.value = history[++hIdx] || ''; return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; else { hIdx = -1; input.value = ''; } return; }
    if (e.key !== 'Enter') return;
    const raw = input.value.trim(); input.value = '';
    if (!raw) return;
    history.unshift(raw); hIdx = -1;
    echo(`you@wired:~$ ${raw}`);
    const res = route(raw);
    if (res != null) say(res);   // user asked → always answer
    bump(4); kick();
  });

  // ---------- greeting (terse; return-visitor aware) ----------
  (function greet() {
    const visits = (parseInt(store.get('naviVisits', '0'), 10) || 0) + 1;
    store.set('naviVisits', visits);
    let g;
    if (visits === 1) g = "connection established. type 'help' — or hit ` for a shell.";
    else if (visits === 2) g = 'you\'re back.';
    else g = name ? `${name}. again.` : `visit ${visits}.`;
    setTimeout(() => { if (naviVisible()) say(g, true); }, 400);
  })();

  // ---------- scroll-aware reactions (terse, throttled, once each) ----------
  const REACT = { projects: 'projects.', experience: 'memory.dump.', contact: 'channel open.' };
  const io = new IntersectionObserver((ents) => {
    ents.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      if (!REACT[id] || e.target._reacted) return;
      e.target._reacted = true;
      bump(8);
      autoSay(REACT[id]);
      io.unobserve(e.target);
    });
  }, { threshold: 0.55 });
  Object.keys(REACT).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });

  // ---------- idle whispers (rare, capped at 3, dry, mutable) ----------
  const WHISPERS = ['still here.', 'the wired doesn\'t close.', 'take your time.'];
  let idleTimer = null, wi = 0;
  function kick() {
    clearTimeout(idleTimer);
    if (wi >= WHISPERS.length) return;                 // cap: stop after the set
    idleTimer = setTimeout(() => {
      if (document.hidden || isQuiet() || (window.WiredTerminal && window.WiredTerminal.isOpen())) { kick(); return; }
      autoSay(WHISPERS[wi]); wi++;
      kick();
    }, 55000 + Math.random() * 20000);                 // 55–75s
  }
  ['pointermove', 'keydown', 'scroll', 'pointerdown'].forEach(ev => addEventListener(ev, kick, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  kick();
})();
