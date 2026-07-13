/* ============================================================
   WiredTerminal — fullscreen shell. ` toggles. navigates the site.
   ============================================================ */
(function () {
  // ---------- virtual filesystem ----------
  const FS = {
    'about.txt': { file: 'Full-stack engineer. I build production systems, developer tools,\nand things that make the hard part feel small.\na node on the wired.' },
    'experience.log': { file: '2025 — now   Role · Company\n2023 — 2025  Role · Company\n2022 — 2023  Role · Company', section: 'experience' },
    'contact.sh': { file: '#!/bin/sh\necho "you@example.com"\necho "github.com/you · linkedin.com/in/you"', section: 'contact' },
    'resume.pdf': { link: '/resume.pdf' },
    'projects': { dir: {
      'project-one': { file: 'project-one (2026)\nGo · PostgreSQL · Docker\nOne-line pitch of what it does.', section: 'projects' },
      'project-two': { file: 'project-two (2025)\nReact · TypeScript · AWS', section: 'projects' },
      'project-three': { file: 'project-three (2025)\nPython · CI/CD', section: 'projects' },
      'project-four': { file: 'project-four (2024)\nNode · Redis', section: 'projects' },
    } },
    'skills': { dir: {
      'lang': { file: 'Go · Python · TypeScript · JavaScript', section: 'skills' },
      'front': { file: 'React · Vite · HTML5 · CSS3', section: 'skills' },
      'back': { file: 'Node · Express · PostgreSQL · Redis', section: 'skills' },
      'ops': { file: 'Docker · CI/CD · Ansible · AWS', section: 'skills' },
    } },
  };

  // ---------- build overlay ----------
  const el = document.createElement('div');
  el.className = 'wterm'; el.id = 'wterm'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="wterm-bar"><span class="live">●</span> you@wired — /dev/tty · type <b>help</b> · <b>`</b> or <b>exit</b> to leave</div>' +
    '<div class="wterm-out" id="wtermOut"></div>' +
    '<div class="wterm-in"><span class="wterm-prompt" id="wtermPrompt">you@wired:/$</span>' +
    '<input id="wtermInput" autocomplete="off" spellcheck="false" aria-label="terminal" /></div>';
  document.body.appendChild(el);
  const out = el.querySelector('#wtermOut');
  const input = el.querySelector('#wtermInput');
  const promptEl = el.querySelector('#wtermPrompt');

  let cwd = [];             // path segments
  let open = false;
  const history = []; let hIdx = -1;

  const node = (segs) => segs.reduce((n, s) => (n && (n.dir || n)[s]) || null, { dir: FS });
  const cwdNode = () => (cwd.length ? node(cwd) : { dir: FS });
  const promptStr = () => 'you@wired:/' + cwd.join('/') + '$';
  function line(t, cls) { const p = document.createElement('div'); if (cls) p.className = cls; p.textContent = t; out.appendChild(p); out.scrollTop = out.scrollHeight; }
  function setPrompt() { promptEl.textContent = promptStr(); }

  function listing(n) {
    const dir = (n && n.dir) || {};
    return Object.keys(dir).map(k => dir[k].dir ? k + '/' : k).join('   ') || '(empty)';
  }

  const run = (raw) => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(' ');
    switch ((cmd || '').toLowerCase()) {
      case '': return;
      case 'help': return line('ls · cd <dir> · cat <file> · open <name> · pwd · world · whoami · clear · exit');
      case 'ls': return line(listing(cwdNode()));
      case 'pwd': return line('/' + cwd.join('/'));
      case 'clear': out.innerHTML = ''; return;
      case 'exit': return close();
      case 'whoami': return line('guest — a signal passing through.');
      case 'world': { const n = document.documentElement.getAttribute('data-theme') === 'real' ? 'wired' : 'real'; (window.crossWorld || window.applyWorld)(n); return line('world → ' + n); }
      case 'sudo': return line('permission already granted. you\'re inside.');
      case 'lain': return line('let\'s all love lain.');
      case 'cd': {
        if (!arg || arg === '/' ) { cwd = []; return setPrompt(); }
        if (arg === '..') { cwd.pop(); return setPrompt(); }
        const target = (cwdNode().dir || {})[arg];
        if (target && target.dir) { cwd.push(arg); return setPrompt(); }
        return line('cd: not a directory: ' + arg, 'err');
      }
      case 'cat': {
        const f = (cwdNode().dir || {})[arg];
        if (f && f.file) return f.file.split('\n').forEach(l => line(l));
        if (f && f.dir) return line('cat: ' + arg + ': is a directory', 'err');
        return line('cat: no such file: ' + arg, 'err');
      }
      case 'open': {
        const f = (cwdNode().dir || {})[arg];
        if (!f) return line('open: not found: ' + arg, 'err');
        if (f.link) { location.href = f.link; return; }
        if (f.section) { line('opening ' + arg + ' ↗'); close(); setTimeout(() => document.getElementById(f.section).scrollIntoView(), 260); return; }
        return line('open: cannot open ' + arg, 'err');
      }
      default: return line(cmd + ': command not found. type help.', 'err');
    }
  };

  function banner() {
    if (out.childElementCount) return;
    ['+------------------------------------------+',
     '|  you are inside the wired. this is a real |',
     '|  shell. try: ls, cd projects, cat, open.  |',
     '+------------------------------------------+'].forEach(l => line(l, 'dim'));
  }

  function openTerm() {
    open = true; el.classList.add('show'); el.setAttribute('aria-hidden', 'false');
    setPrompt(); banner(); setTimeout(() => input.focus(), 30);
  }
  function close() { open = false; el.classList.remove('show'); el.setAttribute('aria-hidden', 'true'); input.blur(); }
  function toggle() { open ? close() : openTerm(); }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx < history.length - 1) input.value = history[++hIdx] || ''; return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; else { hIdx = -1; input.value = ''; } return; }
    if (e.key !== 'Enter') return;
    const raw = input.value; input.value = '';
    line(promptStr() + ' ' + raw, 'echo');
    if (raw.trim()) { history.unshift(raw); hIdx = -1; }
    run(raw);
  });

  // ` toggles globally (ignore when typing in the bottom console)
  addEventListener('keydown', (e) => {
    if (e.key !== '`' && e.code !== 'Backquote') return;
    const t = e.target;
    if (!open && t && (t.id === 'consoleInput' || t.tagName === 'INPUT')) return; // don't hijack other inputs
    e.preventDefault(); toggle();
  });

  window.WiredTerminal = { open: openTerm, close, toggle, isOpen: () => open };
})();
