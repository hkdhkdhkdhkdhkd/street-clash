/* ==========================================================
   STREET CLASH LIVE · Web Audio 音效系统
   无需外部音频文件，全部程序化合成
   ========================================================== */
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var enabled = true;

  function ensure() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
      // 预生成噪声 buffer
      var len = ctx.sampleRate * 1;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { enabled = false; }
  }

  function resume() {
    if (!ctx) ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, dur, type, vol, sweep) {
    if (!enabled || !ctx) return;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (sweep) o.frequency.exponentialRampToValueAtTime(sweep, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.3, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ctx.currentTime + dur);
  }

  function noise(dur, vol, filterFreq) {
    if (!enabled || !ctx) return;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq || 1000;
    f.Q.value = 1;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(); src.stop(ctx.currentTime + dur);
  }

  var SFX = {
    punch: function () { noise(0.08, 0.25, 800); tone(150, 0.05, 'square', 0.15, 80); },
    heavy: function () { noise(0.12, 0.35, 500); tone(100, 0.08, 'square', 0.2, 50); },
    kick: function () { noise(0.1, 0.3, 600); tone(120, 0.06, 'square', 0.18, 60); },
    hit: function () { noise(0.06, 0.3, 1200); tone(200, 0.04, 'triangle', 0.2, 100); },
    block: function () { tone(300, 0.06, 'square', 0.15, 200); noise(0.04, 0.1, 2000); },
    jump: function () { tone(300, 0.1, 'sine', 0.1, 500); },
    land: function () { noise(0.08, 0.2, 300); },
    dash: function () { noise(0.15, 0.2, 1500); },
    skill: function () { tone(400, 0.15, 'sawtooth', 0.15, 200); },
    projectile: function () { tone(200, 0.2, 'sawtooth', 0.15, 600); },
    ko: function () { tone(80, 0.5, 'sawtooth', 0.3, 40); noise(0.4, 0.3, 200); },
    super: function () { tone(100, 0.8, 'sawtooth', 0.25, 800); noise(0.6, 0.2, 500); },
    superHit: function () { tone(500, 0.3, 'square', 0.3, 100); noise(0.2, 0.3, 1000); },
    round: function () { tone(440, 0.1, 'sine', 0.2); setTimeout(() => tone(660, 0.2, 'sine', 0.2), 150); },
    win: function () { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.2), i * 150)); }
  };

  window.SFX = SFX;
  window.SFX.ensure = ensure;
  window.SFX.resume = resume;
})();
