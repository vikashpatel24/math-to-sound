/* ───────────────────────────────────────────────────────────────
   Math to Sound — app logic
   ─────────────────────────────────────────────────────────────── */

(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // ─── Theme toggle ────────────────────────────────────────
  const root = document.documentElement;
  const themeBtn = $('themeToggle');
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    localStorage.setItem('m2s-theme', next);
    if (currentData) drawWaveform(currentData, currentFreq, currentSR);
  });

  // ─── Nav scroll state ────────────────────────────────────
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ─── Reveal on scroll ────────────────────────────────────
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -80px 0px', threshold: 0.05 }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // ─── Presets ─────────────────────────────────────────────
  const PRESETS = {
    basic: [
      ['sine',           'sin(x)'],
      ['square',         'sign(sin(x))'],
      ['sawtooth',       '2*((x/(2*pi)) % 1) - 1'],
      ['triangle',       '2*abs(2*((x/(2*pi)) % 1) - 1) - 1'],
      ['half-rectified', 'max(0, sin(x))'],
    ],
    harmonic: [
      ['harmonics',      'sin(x) + sin(2*x)/2 + sin(3*x)/3 + sin(4*x)/4'],
      ['fourier square', 'sin(x) + sin(3*x)/3 + sin(5*x)/5 + sin(7*x)/7 + sin(9*x)/9'],
      ['major chord',    'sin(x) + sin(5*x/4) + sin(3*x/2)'],
      ['minor chord',    'sin(x) + sin(6*x/5) + sin(3*x/2)'],
      ['power chord',    'sin(x) + sin(3*x/2) + sin(2*x)'],
      ['detuned',        'sin(x) + sin(1.01*x) + sin(0.99*x)'],
      ['organ',          'sin(x) + sin(2*x)/2 + sin(4*x)/4 + sin(8*x)/8'],
    ],
    fm: [
      ['FM bell',        'sin(x + 3*sin(2*x))'],
      ['FM metallic',    'sin(x + 5*sin(x*1.414))'],
      ['ring mod',       'sin(x) * sin(x*7)'],
      ['tremolo',        'sin(x) * (1 + 0.6*sin(0.05*x))'],
      ['vibrato',        'sin(x + 5*sin(0.03*x))'],
    ],
    distort: [
      ['soft clip',      'tanh(4*sin(x))'],
      ['hard distort',   'tanh(20*sin(x))'],
      ['sinh(sin)',      'tanh(sinh(sin(x)))'],
      ['gated',          'sin(x) * sign(sin(0.02*x))'],
    ],
    exotic: [
      ['chirp',          'sin(x^1.4)'],
      ['nested chaos',   'sin(x + sin(2*x + sin(3*x)))'],
      ['decay',          'sin(x) * exp(-0.0002*x)'],
      ['polyrhythm',     'sin(x) + sin(x*1.5) + sin(x*0.75)'],
      ['ASMR pulse',     'sin(x) * (sin(0.01*x)^2)'],
    ],
  };

  const presetGrid = $('presetGrid');
  function renderPresets(cat) {
    presetGrid.innerHTML = '';
    PRESETS[cat].forEach(([name, expr]) => {
      const el = document.createElement('button');
      el.className = 'preset-card';
      el.innerHTML = `
        <div class="preset-name">${name}</div>
        <div class="preset-expr">${expr}</div>
      `;
      el.addEventListener('click', () => {
        exprEl.value = expr;
        renderWavePreview();
        play();
      });
      presetGrid.appendChild(el);
    });
  }
  renderPresets('basic');

  document.querySelectorAll('.preset-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.preset-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderPresets(tab.dataset.cat);
    });
  });

  // ─── Audio engine ────────────────────────────────────────
  const exprEl   = $('expr');
  const errEl    = $('err');
  const freqEl   = $('freq');
  const volEl    = $('volume');
  const freqVal  = $('freqVal');
  const volVal   = $('volVal');
  const durVal   = $('durVal');
  const waveCanvas = $('waveCanvas');
  const specCanvas = $('specCanvas');
  const playBtn  = $('play');

  let audioCtx = null;
  let source   = null;
  let gainNode = null;
  let analyser = null;
  let animHandle = null;
  let isPlaying = false;
  let currentData = null;
  let currentFreq = 220;
  let currentSR = 44100;
  let currentDuration = 3.0;
  let isContinuous = false;

  // Duration option buttons
  document.querySelectorAll('.duration-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.duration-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const v = btn.dataset.dur;
      if (v === 'inf') {
        isContinuous = true;
        // Longer buffer for continuous mode so t-dependent effects
        // (envelopes, tremolo, vibrato) play out before looping.
        currentDuration = 6.0;
        durVal.textContent = '∞ continuous';
      } else {
        isContinuous = false;
        currentDuration = parseFloat(v);
        durVal.textContent = currentDuration.toFixed(1) + ' s';
      }
      if (isPlaying) play();
    });
  });

  function ensureCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    currentSR = audioCtx.sampleRate;
  }

  function compile(expr) {
    try {
      const compiled = math.compile(expr);
      compiled.evaluate({ x: 0, t: 0 });
      errEl.textContent = '';
      exprEl.classList.remove('error');
      return compiled;
    } catch (e) {
      errEl.textContent = e.message;
      exprEl.classList.add('error');
      return null;
    }
  }

  function renderBuffer() {
    ensureCtx();
    const expr = exprEl.value.trim();
    const compiled = compile(expr);
    if (!compiled) return null;

    const freq = parseFloat(freqEl.value);
    currentFreq = freq;

    // For continuous mode, pick a buffer length that's a whole
    // number of cycles for a click-free loop.
    let length;
    if (isContinuous) {
      const samplesPerCycle = currentSR / freq;
      const targetSamples = currentSR * currentDuration;
      const cycles = Math.max(1, Math.round(targetSamples / samplesPerCycle));
      length = Math.round(cycles * samplesPerCycle);
    } else {
      length = Math.floor(currentSR * currentDuration);
    }

    const buffer = audioCtx.createBuffer(1, length, currentSR);
    const data = buffer.getChannelData(0);

    const scope = { x: 0, t: 0 };
    let maxAbs = 0;
    for (let i = 0; i < length; i++) {
      const t = i / currentSR;
      scope.t = t;
      scope.x = 2 * Math.PI * freq * t;
      let v;
      try { v = compiled.evaluate(scope); } catch { v = 0; }
      if (typeof v !== 'number' || !isFinite(v)) v = 0;
      data[i] = v;
      const a = Math.abs(v);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs > 0) for (let i = 0; i < length; i++) data[i] /= maxAbs;

    currentData = data;
    drawWaveform(data, freq, currentSR);
    return buffer;
  }

  function play() {
    const buffer = renderBuffer();
    if (!buffer) return;
    stop();

    source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.loop = isContinuous;

    gainNode = audioCtx.createGain();
    gainNode.gain.value = parseFloat(volEl.value);

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.7;

    source.connect(gainNode);
    gainNode.connect(analyser);
    analyser.connect(audioCtx.destination);

    source.start();
    isPlaying = true;
    playBtn.classList.add('playing');
    playBtn.querySelector('span').textContent = isContinuous ? 'Playing…' : 'Playing';

    if (!isContinuous) {
      source.onended = () => {
        if (source) finishPlayback();
      };
    }
    drawSpectrumLoop();
  }

  function stop() {
    if (source) { try { source.stop(); } catch {} source.disconnect(); source = null; }
    if (gainNode) { gainNode.disconnect(); gainNode = null; }
    if (analyser) { analyser.disconnect(); analyser = null; }
    cancelAnimationFrame(animHandle);
    finishPlayback();
  }

  function finishPlayback() {
    isPlaying = false;
    playBtn.classList.remove('playing');
    playBtn.querySelector('span').textContent = 'Play';
    clearCanvas(specCanvas);
  }

  // ─── Drawing ─────────────────────────────────────────────
  function fitCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  function getCss(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function clearCanvas(canvas) {
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.fillStyle = getCss('--canvas-bg');
    ctx.fillRect(0, 0, w, h);
  }

  function drawWaveform(data, freq, sampleRate) {
    const { ctx, w, h } = fitCanvas(waveCanvas);
    const bg = getCss('--canvas-bg');
    const accent = getCss('--accent');
    const border = getCss('--border');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Zero line
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // 3 cycles of the waveform
    const cyclesToShow = 3;
    const samples = Math.min(data.length, Math.floor(sampleRate * cyclesToShow / freq));

    // Glow underlayer
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    for (let i = 0; i < w; i++) {
      const idx = Math.floor((i / w) * samples);
      const v = data[idx] || 0;
      const y = h / 2 - v * (h / 2 - 8);
      if (i === 0) ctx.moveTo(i, y); else ctx.lineTo(i, y);
    }
    ctx.stroke();

    // Crisp line
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    for (let i = 0; i < w; i++) {
      const idx = Math.floor((i / w) * samples);
      const v = data[idx] || 0;
      const y = h / 2 - v * (h / 2 - 8);
      if (i === 0) ctx.moveTo(i, y); else ctx.lineTo(i, y);
    }
    ctx.stroke();
  }

  function drawSpectrumLoop() {
    if (!analyser) return;
    const { ctx, w, h } = fitCanvas(specCanvas);
    const bins = analyser.frequencyBinCount;
    const data = new Uint8Array(bins);
    const bg = getCss('--canvas-bg');

    function frame() {
      if (!analyser) return;
      analyser.getByteFrequencyData(data);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const usedBins = Math.floor(bins * 0.5); // first half is enough
      const barW = w / usedBins;
      for (let i = 0; i < usedBins; i++) {
        const v = data[i] / 255;
        const bh = v * h;
        const hue = 215 - v * 90; // blue → pink
        ctx.fillStyle = `hsla(${hue}, 95%, ${50 + v * 15}%, ${0.5 + v * 0.5})`;
        ctx.fillRect(i * barW, h - bh, barW + 0.5, bh);
      }
      animHandle = requestAnimationFrame(frame);
    }
    frame();
  }

  function renderWavePreview() {
    ensureCtx();
    const expr = exprEl.value.trim();
    const compiled = compile(expr);
    if (!compiled) return;
    const freq = parseFloat(freqEl.value);
    currentFreq = freq;
    const cyclesToShow = 3;
    const length = Math.floor(currentSR * cyclesToShow / freq);
    const data = new Float32Array(length);
    let maxAbs = 0;
    const scope = { x: 0, t: 0 };
    for (let i = 0; i < length; i++) {
      const t = i / currentSR;
      scope.t = t;
      scope.x = 2 * Math.PI * freq * t;
      let v;
      try { v = compiled.evaluate(scope); } catch { v = 0; }
      if (typeof v !== 'number' || !isFinite(v)) v = 0;
      data[i] = v;
      if (Math.abs(v) > maxAbs) maxAbs = Math.abs(v);
    }
    if (maxAbs > 0) for (let i = 0; i < length; i++) data[i] /= maxAbs;
    currentData = data;
    drawWaveform(data, freq, currentSR);
  }

  // ─── Random function generator ───────────────────────────
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr)   { return arr[(Math.random() * arr.length) | 0]; }

  function randomExpr() {
    const term = () => `${(rand(1, 5) | 0)}*x`;
    const ops = [
      () => `sin(${term()})`,
      () => `cos(${term()})`,
      () => `tanh(${(rand(1, 5) | 0)}*sin(${term()}))`,
      () => `sin(${term()} + ${(rand(1, 5) | 0)}*sin(${(rand(1, 4) | 0)}*x))`,
      () => `sin(${term()})*sin(${(rand(1, 9) | 0)}*x)`,
      () => `sign(sin(${term()}))`,
    ];
    const n = 1 + ((Math.random() * 3) | 0);
    const parts = Array.from({ length: n }, () => pick(ops)());
    let expr = parts.join(' + ');
    if (Math.random() < 0.4) expr = `tanh(${expr})`;
    return expr;
  }

  // ─── WAV download ────────────────────────────────────────
  function bufferToWav(buffer) {
    const numCh = buffer.numberOfChannels;
    const len = buffer.length * numCh * 2 + 44;
    const ab = new ArrayBuffer(len);
    const view = new DataView(ab);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF'); view.setUint32(4, len - 8, true);
    writeStr(8, 'WAVE'); writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true); view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * numCh * 2, true);
    view.setUint16(32, numCh * 2, true); view.setUint16(34, 16, true);
    writeStr(36, 'data'); view.setUint32(40, buffer.length * numCh * 2, true);
    let off = 44;
    for (let i = 0; i < buffer.length; i++) {
      for (let c = 0; c < numCh; c++) {
        const s = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]));
        view.setInt16(off, s * 0x7fff, true);
        off += 2;
      }
    }
    return ab;
  }

  function downloadWav() {
    // Force a non-continuous render for the export
    const wasCont = isContinuous;
    isContinuous = false;
    const buffer = renderBuffer();
    isContinuous = wasCont;
    if (!buffer) return;
    const wav = bufferToWav(buffer);
    const blob = new Blob([wav], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mathtosound-${Date.now()}.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ─── Wire up controls ────────────────────────────────────
  playBtn.addEventListener('click', play);
  $('stop').addEventListener('click', stop);
  $('random').addEventListener('click', () => {
    exprEl.value = randomExpr();
    renderWavePreview();
    play();
  });
  $('download').addEventListener('click', downloadWav);

  const updateLabels = () => {
    freqVal.textContent = freqEl.value;
    volVal.textContent  = Math.round(parseFloat(volEl.value) * 100);
  };
  freqEl.addEventListener('input',  () => { updateLabels(); renderWavePreview(); });
  freqEl.addEventListener('change', () => { if (isPlaying) play(); });
  volEl.addEventListener('input',   () => { updateLabels(); if (gainNode) gainNode.gain.value = parseFloat(volEl.value); });
  exprEl.addEventListener('input', renderWavePreview);

  document.querySelectorAll('.how-play').forEach((btn) => {
    btn.addEventListener('click', () => {
      exprEl.value = btn.dataset.fn;
      renderWavePreview();
      play();
      $('app').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.target === exprEl) return;
    if (e.code === 'Space') { e.preventDefault(); play(); }
    if (e.code === 'Escape') stop();
  });

  updateLabels();
  renderWavePreview();
})();
