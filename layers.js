/* ============================================================
   Hidden layer 13 — konami unlock. (No on-scroll layer HUD.)
   ============================================================ */
(function () {
  const SEQ = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let pos = 0;

  const ov = document.createElement('div');
  ov.className = 'layer13'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML =
    '<div class="l13-box">' +
    '<pre class="l13-art">        .--.\n       |o_o |   LAYER 13\n       |:_/ |   [ restricted ]\n      //   \\ \\\n     (|     | )\n    /\'\\_   _/`\\\n    \\___)=(___/</pre>' +
    '<p>you weren\'t supposed to find this.</p>' +
    '<p>but you did. curiosity like that is the whole job.</p>' +
    '<p class="l13-hint">// say "layer 13" when you reach out — he\'ll know you dug deep.</p>' +
    '<button class="l13-close" id="l13Close">close the connection</button>' +
    '</div>';
  document.body.appendChild(ov);

  function openL13() {
    ov.classList.add('show'); ov.setAttribute('aria-hidden', 'false');
    if (window.WiredAudio) try { window.WiredAudio.glitch(); } catch (e) {}
    if (window.NAVI) window.NAVI.say('layer 13. nice find.');
    try { localStorage.setItem('layer13', '1'); } catch (e) {}
  }
  function closeL13() { ov.classList.remove('show'); ov.setAttribute('aria-hidden', 'true'); }
  ov.querySelector('#l13Close').addEventListener('click', closeL13);

  addEventListener('keydown', (e) => {
    if (ov.classList.contains('show') && e.key === 'Escape') return closeL13();
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = (k === SEQ[pos]) ? pos + 1 : (k === SEQ[0] ? 1 : 0);
    if (pos === SEQ.length) { pos = 0; openL13(); }
  });

  window.WiredLayers = { unlock: openL13 };
})();
