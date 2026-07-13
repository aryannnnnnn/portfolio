/* ============================================================
   WiredAudio — procedural sound. No files. Muted by default.
   window.WiredAudio.{toggle,on,off,key,navi,glitch,boot,enabled}
   ============================================================ */
(function () {
  let ctx = null, master = null, drone = null, enabled = false;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);
  }
  const now = () => ctx.currentTime;

  function noiseBuf(dur) {
    const n = Math.floor(ctx.sampleRate * dur);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function env(g, t, peak, dur, rel = 0.02) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + rel);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // ---- one-shots ----
  function beep(freq, dur, type = 'square', peak = 0.06) {
    if (!enabled || !ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    o.connect(g); g.connect(master);
    env(g, now(), peak, dur); o.start(); o.stop(now() + dur + 0.02);
  }
  function key() {
    if (!enabled || !ctx) return;
    beep(700 + Math.random() * 700, 0.04, 'square', 0.03);
  }
  function navi() {
    if (!enabled || !ctx) return;
    const t = now();
    [880, 660].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      o.connect(g); g.connect(master);
      env(g, t + i * 0.06, 0.05, 0.12); o.start(t + i * 0.06); o.stop(t + i * 0.06 + 0.14);
    });
  }
  function glitch() {
    if (!enabled || !ctx) return;
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf(0.12); bp.type = 'bandpass'; bp.frequency.value = 1200 + Math.random() * 2000; bp.Q.value = 6;
    src.connect(bp); bp.connect(g); g.connect(master);
    env(g, now(), 0.08, 0.1); src.start(); src.stop(now() + 0.12);
  }
  function boot() {
    if (!enabled || !ctx) return;
    const t = now();
    // dial-up-ish: two carrier tones + a noise wash
    [1100, 1750, 980, 1400].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      o.connect(g); g.connect(master);
      env(g, t + i * 0.18, 0.04, 0.18); o.start(t + i * 0.18); o.stop(t + i * 0.18 + 0.2);
    });
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf(0.9); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8;
    src.connect(bp); bp.connect(g); g.connect(master);
    env(g, t + 0.7, 0.05, 0.8, 0.1); src.start(t + 0.7); src.stop(t + 1.5);
    beep(1568, 0.16, 'sine', 0.06); // final ding-ish (delayed)
  }

  // ---- ambient drone ----
  function startDrone() {
    if (!ctx || drone) return;
    drone = ctx.createGain(); drone.gain.value = 0.0; drone.connect(master);
    [55, 55.4, 110].forEach((f) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = f > 100 ? 0.02 : 0.05;
      o.connect(g); g.connect(drone); o.start();
    });
    const src = ctx.createBufferSource(); src.buffer = noiseBuf(2); src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    const ng = ctx.createGain(); ng.gain.value = 0.015;
    src.connect(lp); lp.connect(ng); ng.connect(drone); src.start();
    drone.gain.setTargetAtTime(1.0, now(), 1.5);
  }

  function on() {
    ensure(); if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    enabled = true;
    master.gain.setTargetAtTime(0.5, now(), 0.2);
    startDrone();
    return true;
  }
  function off() {
    enabled = false;
    if (master) master.gain.setTargetAtTime(0.0, now(), 0.2);
  }
  function toggle() { return enabled ? (off(), false) : on(); }

  // clacks on typing (only when enabled)
  addEventListener('keydown', (e) => { if (enabled && e.key.length === 1) key(); });

  window.WiredAudio = {
    get enabled() { return enabled; },
    toggle, on, off, key, navi, glitch, boot,
  };
})();
