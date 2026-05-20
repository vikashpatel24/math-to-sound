/* ───────────────────────────────────────────────────────────────
   Math to Sound — app logic
   ─────────────────────────────────────────────────────────────── */

(() => {
  'use strict';
  const $  = (id) => document.getElementById(id);
  const $$ = (sel, root = document) => root.querySelectorAll(sel);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ─── DOM refs ─────────────────────────────────────────────
  const exprEl    = $('expr');
  const exprREl   = $('exprR');
  const stereoBox = $('stereoRight');
  const errEl     = $('err');
  const playBtn   = $('play');
  const stopBtn   = $('stop');
  const randBtn   = $('random');
  const dlBtn     = $('download');
  const shareBtn  = $('share');
  const recBtn    = $('record');
  const freqEl    = $('freq');
  const volEl     = $('volume');
  const freqVal   = $('freqVal');
  const volVal    = $('volVal');
  const durVal    = $('durVal');
  const waveCanvas= $('waveCanvas');
  const specCanvas= $('specCanvas');
  const attackEl  = $('attack');
  const decayEl   = $('decay');
  const sustainEl = $('sustain');
  const releaseEl = $('release');
  const attackVal = $('attackVal');
  const decayVal  = $('decayVal');
  const sustainVal= $('sustainVal');
  const releaseVal= $('releaseVal');
  const themeBtn  = $('themeToggle');
  const presetGrid = $('presetGrid');
  const presetTabs = $('presetTabs');
  const presetSearch = $('presetSearch');
  const presetEmpty  = $('presetEmpty');
  const presetCount  = $('presetCount');
  const seqList   = $('seqList');
  const seqAddBtn = $('seqAdd');
  const seqClearBtn = $('seqClear');
  const seqPlayBtn  = $('seqPlay');

  // ─── State ────────────────────────────────────────────────
  let audioCtx     = null;
  let source       = null;
  let gainNode     = null;
  let analyser     = null;
  let animHandle   = null;
  let isPlaying    = false;
  let isContinuous = false;
  let currentDuration = 3.0;
  let mode = 'mono';          // 'mono' | 'stereo'
  let currentLeftData = null; // visualizer cache
  let currentFreq  = 220;
  let currentSR    = 44100;
  let activeCat    = 'all';
  let searchTerm   = '';
  let sequence     = [];      // [{expr, exprR, freq, dur}]

  // ─── Theme ────────────────────────────────────────────────
  const root = document.documentElement;
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    localStorage.setItem('m2s-theme', next);
    if (currentLeftData) drawWaveform(currentLeftData, currentFreq, currentSR);
  });

  // ─── Nav scroll ───────────────────────────────────────────
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ─── Reveal on scroll ─────────────────────────────────────
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    }),
    { rootMargin: '0px 0px -80px 0px', threshold: 0.05 }
  );
  $$('.reveal').forEach((el) => io.observe(el));

  // ─── Audio context ────────────────────────────────────────
  function ensureCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    currentSR = audioCtx.sampleRate;
  }

  // ─── Expression compile ──────────────────────────────────
  function compile(expr) {
    try {
      const c = math.compile(expr);
      c.evaluate({ x: 0, t: 0 });
      return c;
    } catch (e) {
      return { __err: e.message };
    }
  }

  function setError(msg) {
    errEl.textContent = msg || '';
    exprEl.classList.toggle('error', !!msg);
    if (exprREl) exprREl.classList.toggle('error', !!msg && mode === 'stereo');
  }

  // ─── ADSR envelope ───────────────────────────────────────
  function applyADSR(data, sampleRate, A, D, S, R) {
    if (isContinuous) return;
    const length = data.length;
    const attackS  = Math.max(1, Math.floor(A * sampleRate));
    const decayS   = Math.max(1, Math.floor(D * sampleRate));
    const releaseS = Math.max(1, Math.floor(R * sampleRate));
    const sustainEnd = Math.max(attackS + decayS + 1, length - releaseS);

    for (let i = 0; i < length; i++) {
      let env;
      if (i < attackS) {
        env = i / attackS;
      } else if (i < attackS + decayS) {
        const t = (i - attackS) / decayS;
        env = 1 + (S - 1) * t;
      } else if (i < sustainEnd) {
        env = S;
      } else {
        const t = (i - sustainEnd) / Math.max(1, length - sustainEnd);
        env = S * (1 - t);
      }
      data[i] *= env;
    }
  }

  function getADSR() {
    return {
      A: parseFloat(attackEl.value),
      D: parseFloat(decayEl.value),
      S: parseFloat(sustainEl.value),
      R: parseFloat(releaseEl.value),
    };
  }

  // ─── Render audio buffer (mono or stereo) ────────────────
  function renderBuffer(opts = {}) {
    ensureCtx();
    const expr  = (opts.expr  ?? exprEl.value).trim();
    const exprR = (opts.exprR ?? exprREl.value).trim();
    const freq  = opts.freq ?? parseFloat(freqEl.value);
    const dur   = opts.dur  ?? currentDuration;
    const stereo = opts.stereo ?? (mode === 'stereo');
    const continuous = opts.continuous ?? isContinuous;

    const compiled = compile(expr);
    if (compiled.__err) { setError(compiled.__err); return null; }
    let compiledR = null;
    if (stereo) {
      compiledR = compile(exprR);
      if (compiledR.__err) { setError(compiledR.__err); return null; }
    }
    setError('');

    currentFreq = freq;

    // Buffer length — for continuous, round to whole cycles for clean looping.
    let length;
    if (continuous) {
      const samplesPerCycle = currentSR / freq;
      const targetSamples = currentSR * dur;
      const cycles = Math.max(1, Math.round(targetSamples / samplesPerCycle));
      length = Math.round(cycles * samplesPerCycle);
    } else {
      length = Math.floor(currentSR * dur);
    }

    const buffer = audioCtx.createBuffer(stereo ? 2 : 1, length, currentSR);
    const dataL = buffer.getChannelData(0);
    const dataR = stereo ? buffer.getChannelData(1) : null;

    const scope = { x: 0, t: 0 };
    let maxAbs = 0;
    for (let i = 0; i < length; i++) {
      const t = i / currentSR;
      scope.t = t;
      scope.x = 2 * Math.PI * freq * t;
      let vL, vR;
      try { vL = compiled.evaluate(scope); } catch { vL = 0; }
      if (typeof vL !== 'number' || !isFinite(vL)) vL = 0;
      dataL[i] = vL;
      if (Math.abs(vL) > maxAbs) maxAbs = Math.abs(vL);
      if (stereo) {
        try { vR = compiledR.evaluate(scope); } catch { vR = 0; }
        if (typeof vR !== 'number' || !isFinite(vR)) vR = 0;
        dataR[i] = vR;
        if (Math.abs(vR) > maxAbs) maxAbs = Math.abs(vR);
      }
    }

    if (maxAbs > 0) {
      const inv = 1 / maxAbs;
      for (let i = 0; i < length; i++) {
        dataL[i] *= inv;
        if (stereo) dataR[i] *= inv;
      }
    }

    // Envelope (only for finite playback)
    if (!continuous) {
      const adsr = getADSR();
      applyADSR(dataL, currentSR, adsr.A, adsr.D, adsr.S, adsr.R);
      if (stereo) applyADSR(dataR, currentSR, adsr.A, adsr.D, adsr.S, adsr.R);
    }

    currentLeftData = dataL;
    drawWaveform(dataL, freq, currentSR);
    return buffer;
  }

  // ─── Play / stop ──────────────────────────────────────────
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

    // hook recorder if armed
    if (recordStreamDest) gainNode.connect(recordStreamDest);

    source.start();
    isPlaying = true;
    playBtn.classList.add('playing');
    playBtn.querySelector('span').textContent = isContinuous ? 'Playing…' : 'Playing';

    if (!isContinuous) {
      source.onended = () => { if (source) finishPlayback(); };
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

  // ─── Visualizers ──────────────────────────────────────────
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

    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

    const cyclesToShow = 3;
    const samples = Math.min(data.length, Math.floor(sampleRate * cyclesToShow / freq));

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
      const usedBins = Math.floor(bins * 0.5);
      const barW = w / usedBins;
      for (let i = 0; i < usedBins; i++) {
        const v = data[i] / 255;
        const bh = v * h;
        const hue = 215 - v * 90;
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
    if (compiled.__err) { setError(compiled.__err); return; }
    setError('');
    const freq = parseFloat(freqEl.value);
    currentFreq = freq;
    const cyclesToShow = 3;
    const length = Math.floor(currentSR * cyclesToShow / freq);
    const data = new Float32Array(length);
    let maxAbs = 0;
    const scope = { x: 0, t: 0 };
    for (let i = 0; i < length; i++) {
      const t = i / currentSR;
      scope.t = t; scope.x = 2 * Math.PI * freq * t;
      let v;
      try { v = compiled.evaluate(scope); } catch { v = 0; }
      if (typeof v !== 'number' || !isFinite(v)) v = 0;
      data[i] = v;
      if (Math.abs(v) > maxAbs) maxAbs = Math.abs(v);
    }
    if (maxAbs > 0) for (let i = 0; i < length; i++) data[i] /= maxAbs;
    currentLeftData = data;
    drawWaveform(data, freq, currentSR);
  }

  // ─── Preset library ──────────────────────────────────────
  const PRESETS = window.MTS_PRESETS || [];
  const CATEGORIES = window.MTS_CATEGORIES || [{ id: 'all', name: 'All', icon: '◉' }];
  if (presetCount) presetCount.textContent = PRESETS.length;
  if (presetSearch) presetSearch.placeholder = `Search ${PRESETS.length} presets by name or formula…`;

  function renderCategoryTabs() {
    presetTabs.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.className = 'preset-tab' + (cat.id === activeCat ? ' active' : '');
      btn.dataset.cat = cat.id;
      const count = cat.id === 'all'
        ? PRESETS.length
        : PRESETS.filter((p) => p.cat === cat.id).length;
      btn.innerHTML = `<span class="cat-icon">${cat.icon}</span><span>${cat.name}</span><span class="cat-count">${count}</span>`;
      btn.addEventListener('click', () => {
        activeCat = cat.id;
        $$('.preset-tab', presetTabs).forEach((t) => t.classList.toggle('active', t.dataset.cat === cat.id));
        renderPresets();
      });
      presetTabs.appendChild(btn);
    });
  }

  function renderPresets() {
    presetGrid.innerHTML = '';
    const q = searchTerm.trim().toLowerCase();
    const filtered = PRESETS.filter((p) => {
      if (activeCat !== 'all' && p.cat !== activeCat) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.expr.toLowerCase().includes(q);
    });

    presetEmpty.hidden = filtered.length > 0;

    filtered.forEach((p) => {
      const el = document.createElement('button');
      el.className = 'preset-card';
      const durBadge = p.dur === 'inf' ? '∞' : (p.dur ? p.dur + 's' : '3s');
      el.innerHTML = `
        <div class="preset-name">${p.name}</div>
        <div class="preset-expr">${p.expr}</div>
        <div class="preset-meta">
          <span class="preset-tag">${p.freq} Hz</span>
          <span class="preset-tag">${durBadge}</span>
        </div>
      `;
      el.addEventListener('click', () => loadPreset(p));
      presetGrid.appendChild(el);
    });
  }

  function loadPreset(p) {
    exprEl.value = p.expr;
    freqEl.value = p.freq;
    freqVal.textContent = p.freq;

    // Apply suggested duration
    const d = p.dur ?? 3;
    if (d === 'inf') {
      isContinuous = true;
      currentDuration = 6.0;
      durVal.textContent = '∞ continuous';
      $$('.duration-opt').forEach((b) => b.classList.toggle('active', b.dataset.dur === 'inf'));
    } else {
      isContinuous = false;
      currentDuration = +d;
      durVal.textContent = (+d).toFixed(1) + ' s';
      $$('.duration-opt').forEach((b) => {
        b.classList.toggle('active', !isNaN(+b.dataset.dur) && +b.dataset.dur === +d);
      });
      // If no exact match in the duration buttons, none are active — that's fine
    }

    renderWavePreview();
    play();
  }

  if (presetSearch) {
    presetSearch.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderPresets();
    });
  }

  renderCategoryTabs();
  renderPresets();

  // ─── Mode toggle (mono/stereo) ───────────────────────────
  $$('.mode-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      $$('.mode-opt').forEach((b) => b.classList.toggle('active', b === btn));
      stereoBox.hidden = mode !== 'stereo';
      $('exprLabel').textContent = mode === 'stereo' ? 'f(x) — left channel' : 'f(x)';
      if (isPlaying) play();
    });
  });

  // ─── Duration options ────────────────────────────────────
  $$('.duration-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.duration-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const v = btn.dataset.dur;
      if (v === 'inf') {
        isContinuous = true;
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

  // ─── ADSR labels ─────────────────────────────────────────
  function updateAdsrLabels() {
    attackVal.textContent  = (+attackEl.value).toFixed(2) + ' s';
    decayVal.textContent   = (+decayEl.value).toFixed(2) + ' s';
    sustainVal.textContent = Math.round(+sustainEl.value * 100) + '%';
    releaseVal.textContent = (+releaseEl.value).toFixed(2) + ' s';
  }
  [attackEl, decayEl, sustainEl, releaseEl].forEach((el) => {
    el.addEventListener('input', updateAdsrLabels);
    el.addEventListener('change', () => { if (isPlaying && !isContinuous) play(); });
  });
  updateAdsrLabels();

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
    const chans = [];
    for (let c = 0; c < numCh; c++) chans.push(buffer.getChannelData(c));
    for (let i = 0; i < buffer.length; i++) {
      for (let c = 0; c < numCh; c++) {
        const s = Math.max(-1, Math.min(1, chans[c][i]));
        view.setInt16(off, s * 0x7fff, true);
        off += 2;
      }
    }
    return ab;
  }

  function downloadWav() {
    const wasCont = isContinuous;
    isContinuous = false;
    const buffer = renderBuffer({ continuous: false });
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

  // ─── Recording state placeholder (wired in chunk 2) ──────
  let recordStreamDest = null;

  // ─── Wire up basic controls ──────────────────────────────
  playBtn.addEventListener('click', play);
  stopBtn.addEventListener('click', stop);
  randBtn.addEventListener('click', () => {
    exprEl.value = randomExpr();
    renderWavePreview();
    play();
  });
  dlBtn.addEventListener('click', downloadWav);

  const updateLabels = () => {
    freqVal.textContent = freqEl.value;
    volVal.textContent  = Math.round(parseFloat(volEl.value) * 100);
  };
  freqEl.addEventListener('input',  () => { updateLabels(); renderWavePreview(); });
  freqEl.addEventListener('change', () => { if (isPlaying) play(); });
  volEl.addEventListener('input',   () => { updateLabels(); if (gainNode) gainNode.gain.value = parseFloat(volEl.value); });
  exprEl.addEventListener('input',  renderWavePreview);
  if (exprREl) exprREl.addEventListener('input', () => { if (mode === 'stereo' && isPlaying) play(); });

  // ─── "How it works" inline play buttons ──────────────────
  $$('.how-play').forEach((btn) => {
    btn.addEventListener('click', () => {
      exprEl.value = btn.dataset.fn;
      renderWavePreview();
      play();
      $('app').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // ─── Keyboard shortcuts ──────────────────────────────────
  document.addEventListener('keydown', (e) => {
    if (e.target === exprEl || e.target === exprREl || e.target === presetSearch) return;
    if (e.code === 'Space')  { e.preventDefault(); play(); }
    if (e.code === 'Escape') stop();
    if (e.key === '/')       { e.preventDefault(); presetSearch?.focus(); }
    if (e.key === 'r' || e.key === 'R') randBtn.click();
  });

  // Expose for follow-up chunks
  window.__m2s = {
    play, stop, renderBuffer, bufferToWav,
    get isPlaying() { return isPlaying; },
    get gainNode() { return gainNode; },
    setRecordDest: (d) => { recordStreamDest = d; },
    audioCtx: () => audioCtx,
    sequence,
    exprEl, exprREl, freqEl, volEl,
  };

  // ─── URL hash (shareable links) ──────────────────────────
  let hashTimer = null;
  function updateHashFromState() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const p = new URLSearchParams();
      p.set('f', exprEl.value);
      if (mode === 'stereo') { p.set('g', exprREl.value); p.set('m', 's'); }
      p.set('hz',  freqEl.value);
      p.set('d',   isContinuous ? 'inf' : currentDuration);
      const adsr = getADSR();
      if (adsr.A !== 0.02 || adsr.D !== 0.10 || adsr.S !== 1 || adsr.R !== 0.10) {
        p.set('e', [adsr.A, adsr.D, adsr.S, adsr.R].map((v) => +v.toFixed(3)).join(','));
      }
      history.replaceState(null, '', '#' + p.toString());
    }, 220);
  }

  function loadFromHash() {
    if (!location.hash || location.hash.length < 2) return;
    const p = new URLSearchParams(location.hash.slice(1));
    const f = p.get('f'), g = p.get('g'), hz = p.get('hz'), d = p.get('d'), e = p.get('e'), m = p.get('m');

    if (f) exprEl.value = f;
    if (g || m === 's') {
      mode = 'stereo';
      if (g) exprREl.value = g;
      $$('.mode-opt').forEach((b) => b.classList.toggle('active', b.dataset.mode === 'stereo'));
      stereoBox.hidden = false;
      $('exprLabel').textContent = 'f(x) — left channel';
    }
    if (hz) {
      freqEl.value = hz;
      freqVal.textContent = hz;
      currentFreq = +hz;
    }
    if (d) {
      if (d === 'inf') {
        isContinuous = true;
        currentDuration = 6.0;
        durVal.textContent = '∞ continuous';
        $$('.duration-opt').forEach((b) => b.classList.toggle('active', b.dataset.dur === 'inf'));
      } else {
        isContinuous = false;
        currentDuration = parseFloat(d);
        durVal.textContent = currentDuration.toFixed(1) + ' s';
        $$('.duration-opt').forEach((b) => {
          b.classList.toggle('active', !isNaN(+b.dataset.dur) && Math.abs(+b.dataset.dur - currentDuration) < 0.01);
        });
      }
    }
    if (e) {
      const parts = e.split(',').map(parseFloat);
      if (parts.length === 4 && parts.every((v) => !isNaN(v))) {
        attackEl.value  = parts[0];
        decayEl.value   = parts[1];
        sustainEl.value = parts[2];
        releaseEl.value = parts[3];
        updateAdsrLabels();
      }
    }
  }

  async function copyShareLink() {
    updateHashFromState();
    await new Promise((r) => setTimeout(r, 250));
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
    shareBtn.classList.add('copied');
    shareBtn.querySelector('span').textContent = 'Copied!';
    setTimeout(() => {
      shareBtn.classList.remove('copied');
      shareBtn.querySelector('span').textContent = 'Share';
    }, 1500);
  }

  shareBtn.addEventListener('click', copyShareLink);
  exprEl.addEventListener('input', updateHashFromState);
  if (exprREl) exprREl.addEventListener('input', updateHashFromState);
  freqEl.addEventListener('change', updateHashFromState);
  [attackEl, decayEl, sustainEl, releaseEl].forEach((el) => el.addEventListener('change', updateHashFromState));
  $$('.duration-opt').forEach((b) => b.addEventListener('click', updateHashFromState));
  $$('.mode-opt').forEach((b) => b.addEventListener('click', updateHashFromState));

  window.addEventListener('hashchange', loadFromHash);

  // ─── Sequencer ───────────────────────────────────────────
  function renderSequence() {
    seqList.innerHTML = '';
    if (sequence.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'seq-empty';
      empty.textContent = 'No notes yet. Set up a sound above, then click "+ Add note from current".';
      seqList.appendChild(empty);
      return;
    }
    sequence.forEach((note, i) => {
      const el = document.createElement('div');
      el.className = 'seq-note';
      const durStr = note.dur + 's';
      el.innerHTML = `
        <div class="seq-num">${i + 1}</div>
        <div class="seq-expr" title="${note.expr}${note.stereo ? '  |  R: ' + note.exprR : ''}">${note.stereo ? '⟪ ' : ''}${note.expr}${note.stereo ? ' ⟫' : ''}</div>
        <div class="seq-meta">${note.freq} Hz</div>
        <div class="seq-meta">${durStr}</div>
        <button class="seq-remove" aria-label="Remove note">×</button>
      `;
      el.querySelector('.seq-remove').addEventListener('click', () => {
        sequence.splice(i, 1);
        renderSequence();
      });
      seqList.appendChild(el);
    });
  }

  function renderNoteBuffer(note, SR, asStereo) {
    const compiled = compile(note.expr);
    if (compiled.__err) return null;
    const compiledR = (asStereo && note.stereo && note.exprR) ? compile(note.exprR) : null;
    if (compiledR && compiledR.__err) return null;
    const noteDur = Math.max(0.1, +note.dur || 1);
    const length = Math.floor(SR * noteDur);
    const buffer = audioCtx.createBuffer(asStereo ? 2 : 1, length, SR);
    const dataL = buffer.getChannelData(0);
    const dataR = asStereo ? buffer.getChannelData(1) : null;
    const scope = { x: 0, t: 0 };
    let maxAbs = 0;
    for (let i = 0; i < length; i++) {
      const t = i / SR;
      scope.t = t;
      scope.x = 2 * Math.PI * note.freq * t;
      let vL, vR;
      try { vL = compiled.evaluate(scope); } catch { vL = 0; }
      if (typeof vL !== 'number' || !isFinite(vL)) vL = 0;
      dataL[i] = vL;
      if (Math.abs(vL) > maxAbs) maxAbs = Math.abs(vL);
      if (asStereo) {
        const cR = compiledR || compiled;
        try { vR = cR.evaluate(scope); } catch { vR = 0; }
        if (typeof vR !== 'number' || !isFinite(vR)) vR = 0;
        dataR[i] = vR;
        if (Math.abs(vR) > maxAbs) maxAbs = Math.abs(vR);
      }
    }
    if (maxAbs > 0) {
      const inv = 1 / maxAbs;
      for (let i = 0; i < length; i++) {
        dataL[i] *= inv;
        if (asStereo) dataR[i] *= inv;
      }
    }
    // Always apply ADSR for sequencer notes (they're finite by definition)
    const adsr = getADSR();
    const wasCont = isContinuous;
    isContinuous = false;
    applyADSR(dataL, SR, adsr.A, adsr.D, adsr.S, adsr.R);
    if (asStereo) applyADSR(dataR, SR, adsr.A, adsr.D, adsr.S, adsr.R);
    isContinuous = wasCont;
    return buffer;
  }

  seqAddBtn.addEventListener('click', () => {
    sequence.push({
      expr: exprEl.value,
      exprR: mode === 'stereo' ? exprREl.value : null,
      freq: parseFloat(freqEl.value),
      dur: isContinuous ? 1.5 : currentDuration,
      stereo: mode === 'stereo',
    });
    renderSequence();
  });

  seqClearBtn.addEventListener('click', () => {
    sequence.length = 0;
    renderSequence();
  });

  seqPlayBtn.addEventListener('click', () => {
    if (sequence.length === 0) return;
    ensureCtx();
    stop();

    const SR = audioCtx.sampleRate;
    const hasStereo = sequence.some((n) => n.stereo);
    const noteBufs = sequence.map((n) => renderNoteBuffer(n, SR, hasStereo)).filter(Boolean);
    if (noteBufs.length === 0) return;
    const totalLength = noteBufs.reduce((a, b) => a + b.length, 0);
    const combined = audioCtx.createBuffer(hasStereo ? 2 : 1, totalLength, SR);
    let offset = 0;
    noteBufs.forEach((b) => {
      for (let c = 0; c < combined.numberOfChannels; c++) {
        const src = b.getChannelData(Math.min(c, b.numberOfChannels - 1));
        const dst = combined.getChannelData(c);
        for (let j = 0; j < src.length; j++) dst[offset + j] = src[j];
      }
      offset += b.length;
    });

    source = audioCtx.createBufferSource();
    source.buffer = combined;
    source.loop = false;
    gainNode = audioCtx.createGain();
    gainNode.gain.value = parseFloat(volEl.value);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.7;
    source.connect(gainNode);
    gainNode.connect(analyser);
    analyser.connect(audioCtx.destination);
    if (recordStreamDest) gainNode.connect(recordStreamDest);
    source.start();
    isPlaying = true;
    playBtn.classList.add('playing');
    playBtn.querySelector('span').textContent = 'Sequence';
    source.onended = () => { if (source) finishPlayback(); };
    drawSpectrumLoop();
    drawWaveform(combined.getChannelData(0), sequence[0].freq, SR);
  });

  // ─── Recording ───────────────────────────────────────────
  let mediaRecorder = null;
  let recordChunks = [];
  let isRecording = false;
  let recordMime = '';

  function startRecording() {
    ensureCtx();
    recordChunks = [];
    recordStreamDest = audioCtx.createMediaStreamDestination();
    if (gainNode) gainNode.connect(recordStreamDest);

    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    recordMime = '';
    for (const m of candidates) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) { recordMime = m; break; }
    }
    if (typeof MediaRecorder === 'undefined') {
      alert('Recording isn’t supported in this browser.');
      recordStreamDest = null;
      return;
    }

    try {
      mediaRecorder = new MediaRecorder(recordStreamDest.stream, recordMime ? { mimeType: recordMime } : undefined);
    } catch (err) {
      alert('Could not start recording: ' + err.message);
      recordStreamDest = null;
      return;
    }

    mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recordChunks.push(e.data); };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordChunks, { type: recordMime || 'audio/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const ext = recordMime.includes('mp4') ? 'm4a'
                : recordMime.includes('ogg') ? 'ogg'
                : 'webm';
      a.href = url;
      a.download = `mathtosound-rec-${Date.now()}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      recordStreamDest = null;
    };

    mediaRecorder.start(100);
    isRecording = true;
    recBtn.classList.add('recording');
    recBtn.querySelector('span').textContent = 'Stop & save';

    // Auto-start playback if nothing's playing so users actually capture sound
    if (!isPlaying) play();
  }

  function stopRecording() {
    if (!mediaRecorder) return;
    try { mediaRecorder.stop(); } catch {}
    mediaRecorder = null;
    isRecording = false;
    recBtn.classList.remove('recording');
    recBtn.querySelector('span').textContent = 'Record';
  }

  recBtn.addEventListener('click', () => {
    isRecording ? stopRecording() : startRecording();
  });

  // ─── PWA service worker ──────────────────────────────────
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {/* fail silently */});
    });
  }

  // ─── Init ────────────────────────────────────────────────
  loadFromHash();
  updateLabels();
  renderWavePreview();
  renderSequence();
})();
