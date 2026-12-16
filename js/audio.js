/**
 * VANCE PROTOCOL — Motor de Áudio Procedural (Web Audio API)
 * Zero arquivos MP3 externos. Todos os sons são sintetizados em tempo real.
 */

// Fonte bitmap 5x7 minimalista para síntese real no espectrograma (Fase 09)
const SPECTROGRAM_FONT = {
  C: [
    '01110',
    '10001',
    '10000',
    '10000',
    '10000',
    '10001',
    '01110',
  ],
  O: [
    '01110',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  N: [
    '10001',
    '11001',
    '10101',
    '10011',
    '10001',
    '10001',
    '10001',
  ],
  T: [
    '11111',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
  ],
  E: [
    '11111',
    '10000',
    '10000',
    '11110',
    '10000',
    '10000',
    '11111',
  ],
  A: [
    '01110',
    '10001',
    '10001',
    '11111',
    '10001',
    '10001',
    '10001',
  ],
  ' ': [
    '000',
    '000',
    '000',
    '000',
    '000',
    '000',
    '000',
  ],
};

class ProceduralAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.droneNodes = null;
    this.activeStreams = new Set();
    this._heartbeatTimer = null;
    this._heartbeatMode = 'off';
    this._flatlineNodes = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.65;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(isMuted) {
    this.muted = Boolean(isMuted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.65, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  /**
   * Drone ambiente subterrâneo contínuo (Setor 04)
   */
  startAmbientDrone() {
    const ctx = this.init();
    if (!ctx || this.droneNodes) return;

    const now = ctx.currentTime;
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.exponentialRampToValueAtTime(0.11, now + 2.5);

    const oscLow = ctx.createOscillator();
    oscLow.type = 'sawtooth';
    oscLow.frequency.value = 46;

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.value = 69.5;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 18;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 135;
    filter.Q.value = 2.4;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscLow.connect(filter);
    oscSub.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.masterGain);

    oscLow.start(now);
    oscSub.start(now);
    lfo.start(now);

    this.droneNodes = { oscLow, oscSub, lfo, droneGain };
  }

  stopAmbientDrone() {
    if (!this.droneNodes || !this.ctx) return;
    const { oscLow, oscSub, lfo, droneGain } = this.droneNodes;
    const now = this.ctx.currentTime;
    try {
      droneGain.gain.setTargetAtTime(0.0001, now, 0.25);
      oscLow.stop(now + 0.8);
      oscSub.stop(now + 0.8);
      lfo.stop(now + 0.8);
    } catch {
      // ignore already stopped
    }
    this.droneNodes = null;
  }

  /**
   * Clique de tecla mecânica
   */
  playKeyClick(pitchOffset = 0) {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // Transiente curto de ruído filtrado
    const bufSize = Math.floor(ctx.sampleRate * 0.018);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2100 + pitchOffset + Math.random() * 280;
    filter.Q.value = 2.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  /**
   * Bipe limpo de Código Morse
   */
  playMorseBeep(durationMs = 140, freq = 760) {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = durationMs / 1000;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    gain.gain.setValueAtTime(0.16, Math.max(now + 0.015, now + dur - 0.015));
    gain.gain.linearRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Estática de glitch / interferência digital
   */
  playGlitchStatic(durationMs = 450) {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = durationMs / 1000;

    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const stutter = Math.sin(i / 65) > -0.2 ? 1 : 0.15;
      data[i] = (Math.random() * 2 - 1) * stutter;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(320, now + dur);
    bp.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    // Som de queda de sinal simultâneo
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + dur);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.12, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);

    noise.start(now);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Onda senoidal pura (testes de frequência / sensores)
   */
  playSineWave(freq = 440, durationMs = 300, volume = 0.15) {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const dur = durationMs / 1000;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /**
   * Pistão hidráulico / descompressão de trava blindada
   */
  playHydraulicPiston() {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // 1. Impacto grave metálico
    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(125, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.35);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.42, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    thud.connect(thudGain);
    thudGain.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.42);

    // 2. Chiado pneumático de despressurização
    const dur = 0.9;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const hiss = ctx.createBufferSource();
    hiss.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now + 0.12);
    hp.frequency.exponentialRampToValueAtTime(750, now + dur);

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.0001, now);
    hissGain.gain.linearRampToValueAtTime(0.24, now + 0.16);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    hiss.connect(hp);
    hp.connect(hissGain);
    hissGain.connect(this.masterGain);
    hiss.start(now + 0.08);
  }

  /**
   * Som calmo final / acorde etéreo de alívio
   */
  playCalmEnding() {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25]; // Cmaj9

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.15 + 1.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.15);
      osc.stop(now + 5.4);
    });
  }

  playSuccessChime() {
    this.playSineWave(587.33, 120, 0.12);
    setTimeout(() => this.playSineWave(880, 220, 0.13), 100);
  }

  playErrorBuzz() {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(105, now + 0.22);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playNotificationPing() {
    this.playSineWave(980, 90, 0.08);
  }

  /**
   * Alarme de vazamento de ar / penalidade de tempo
   */
  playAirLeakAlarm() {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    // 1. Chiado curto de despressurização / vazamento
    const dur = 0.55;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.6));
    }
    const hiss = ctx.createBufferSource();
    hiss.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800, now);
    hp.frequency.exponentialRampToValueAtTime(900, now + dur);
    hp.Q.value = 1.6;

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.24, now);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    hiss.connect(hp);
    hp.connect(hissGain);
    hissGain.connect(this.masterGain);
    hiss.start(now);

    // 2. Bipe duplo de alerta industrial
    [0, 0.16].forEach((offset) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now + offset);
      osc.frequency.linearRampToValueAtTime(290, now + offset + 0.11);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.14, now + offset + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    });
  }

  /**
   * Pulso único de batimento cardíaco (lub-dub grave)
   */
  _playSingleHeartbeat(intensity = 0.22) {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const beat = (delay, freq, gainPeak) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(28, now + delay + 0.16);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.18);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    };

    beat(0, 62, intensity);
    beat(0.22, 48, intensity * 0.72);
  }

  /**
   * Controla o batimento cardíaco contínuo da hipóxia ('off' | 'slow' | 'fast')
   */
  setHeartbeat(mode = 'off') {
    if (this._heartbeatMode === mode) return;
    this._heartbeatMode = mode;
    if (this._heartbeatTimer) {
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
    }
    if (mode === 'off') return;

    const intervalMs = mode === 'fast' ? 620 : 1250;
    const intensity = mode === 'fast' ? 0.32 : 0.2;
    this._playSingleHeartbeat(intensity);
    this._heartbeatTimer = setInterval(() => {
      this._playSingleHeartbeat(intensity);
    }, intervalMs);
  }

  /**
   * Bipe de alerta industrial para Purga Térmica (< 3 min / < 1 min)
   */
  playThermalBeep(urgent = false) {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = urgent ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(urgent ? 940 : 620, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(urgent ? 0.11 : 0.08, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (urgent ? 0.14 : 0.2));

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + (urgent ? 0.16 : 0.22));
  }

  /**
   * Linha plana contínua (Game Over por Hipóxia)
   */
  playFlatline() {
    const ctx = this.init();
    if (!ctx) return;
    this.stopFlatline();
    this.setHeartbeat('off');
    this.stopAmbientDrone();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 960;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);

    this._flatlineNodes = { osc, gain };
  }

  stopFlatline() {
    if (!this._flatlineNodes || !this.ctx) return;
    const { osc, gain } = this._flatlineNodes;
    const now = this.ctx.currentTime;
    try {
      gain.gain.setTargetAtTime(0.0001, now, 0.08);
      osc.stop(now + 0.25);
    } catch {}
    this._flatlineNodes = null;
  }

  /**
   * Som pesado de comporta blindada selando (Game Over por Purga Térmica)
   */
  playHeavySeal() {
    const ctx = this.init();
    if (!ctx || this.muted) return;
    this.setHeartbeat('off');
    this.stopAmbientDrone();
    const now = ctx.currentTime;

    // 1. Estrondo metálico grave
    const thud = ctx.createOscillator();
    thud.type = 'sawtooth';
    thud.frequency.setValueAtTime(110, now);
    thud.frequency.exponentialRampToValueAtTime(24, now + 0.9);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.5, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    thud.connect(lp);
    lp.connect(thudGain);
    thudGain.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 1.15);

    // 2. Travamento pneumático longo
    const dur = 1.4;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1200, now + 0.15);
    bp.frequency.exponentialRampToValueAtTime(240, now + dur);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.28, now + 0.2);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now + 0.1);
  }

  stopSurvivalAudio() {
    this.setHeartbeat('off');
    this.stopFlatline();
  }

  /**
   * Fase 09: Sintetiza uma nota de voz com ruído grave + palavra desenhada
   * nas frequências agudas usando osciladores reais ligados a um AnalyserNode.
   * Retorna { analyser, stop, durationSec, minFreq, maxFreq }.
   */
  createSpectrogramVoiceNote(word = 'CONTENCAO', onEnded = null) {
    const ctx = this.init();
    if (!ctx) return null;

    // Monta matriz de colunas (7 linhas x N colunas) da palavra
    const upper = word.toUpperCase();
    const columns = [];
    // Margem inicial
    for (let p = 0; p < 3; p++) columns.push([0, 0, 0, 0, 0, 0, 0]);
    for (const ch of upper) {
      const glyph = SPECTROGRAM_FONT[ch] || SPECTROGRAM_FONT[' '];
      const width = glyph[0].length;
      for (let c = 0; c < width; c++) {
        const colBits = [];
        for (let r = 0; r < 7; r++) {
          colBits.push(glyph[r][c] === '1' ? 1 : 0);
        }
        columns.push(colBits);
      }
      // Espaço entre letras (2 colunas)
      columns.push([0, 0, 0, 0, 0, 0, 0]);
      columns.push([0, 0, 0, 0, 0, 0, 0]);
    }
    for (let p = 0; p < 3; p++) columns.push([0, 0, 0, 0, 0, 0, 0]);

    const colDuration = 0.095; // segundos por coluna (~6s total)
    const totalDuration = columns.length * colDuration;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.08;

    const outGain = ctx.createGain();
    outGain.gain.value = 0.85;
    outGain.connect(analyser);

    // Conecta também ao masterGain em volume suave para que o jogador ouça a estática + agudos sutis
    const audibleGain = ctx.createGain();
    audibleGain.gain.value = 0.14;
    analyser.connect(audibleGain);
    audibleGain.connect(this.masterGain);

    const now = ctx.currentTime + 0.05;
    const stopCallbacks = [];

    // 1. Ruído grave/médio de fita/estática (200Hz - 2200Hz)
    const noiseLen = Math.floor(ctx.sampleRate * (totalDuration + 0.2));
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      nd[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 2100;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.35;

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(outGain);
    noiseSrc.start(now);
    noiseSrc.stop(now + totalDuration + 0.05);
    stopCallbacks.push(() => {
      try { noiseSrc.stop(); } catch {}
    });

    // 2. 7 osciladores nas frequências agudas (topo = 8600 Hz, base = 4400 Hz)
    // Linha 0 (topo da letra) -> 8600 Hz ... Linha 6 (base da letra) -> 4400 Hz
    const rowFreqs = [8600, 7900, 7200, 6500, 5800, 5100, 4400];

    rowFreqs.forEach((freq, rowIdx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const rowGain = ctx.createGain();
      rowGain.gain.setValueAtTime(0.0001, now);

      columns.forEach((col, colIdx) => {
        const t = now + colIdx * colDuration;
        const val = col[rowIdx] ? 0.32 : 0.0001;
        rowGain.gain.setValueAtTime(val, t);
      });
      rowGain.gain.setValueAtTime(0.0001, now + totalDuration);

      osc.connect(rowGain);
      rowGain.connect(outGain);
      osc.start(now);
      osc.stop(now + totalDuration + 0.06);

      stopCallbacks.push(() => {
        try { osc.stop(); } catch {}
      });
    });

    let ended = false;
    const endTimer = setTimeout(() => {
      if (!ended) {
        ended = true;
        this.activeStreams.delete(handle);
        if (onEnded) onEnded();
      }
    }, (totalDuration + 0.15) * 1000);

    const stop = () => {
      clearTimeout(endTimer);
      stopCallbacks.forEach(fn => fn());
      try {
        outGain.disconnect();
        audibleGain.disconnect();
      } catch {}
      this.activeStreams.delete(handle);
      ended = true;
    };

    const handle = {
      analyser,
      stop,
      durationSec: totalDuration,
      minFreq: 0,
      maxFreq: 10000,
    };

    this.activeStreams.add(handle);
    return handle;
  }

  /**
   * Fase 19: Cria e reproduz um AudioBuffer de fita magnética (normal ou invertido via buffer.reverse()).
   * Retorna { stop, durationSec, isReversed }.
   */
  createReversibleTapeAudio(isReversed = true, onEnded = null) {
    const ctx = this.init();
    if (!ctx) return null;

    const sampleRate = ctx.sampleRate;
    const durationSec = 3.4;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    // 4 sílabas formânticas distintas representando "PRO - TO - CO - LO" na fita original
    const syllables = [
      { start: 0.45, end: 0.98, f1: 420, f2: 880, pitch: 122 },
      { start: 1.08, end: 1.56, f1: 480, f2: 960, pitch: 132 },
      { start: 1.66, end: 2.18, f1: 450, f2: 910, pitch: 118 },
      { start: 2.28, end: 2.95, f1: 390, f2: 780, pitch: 104 },
    ];

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sampleRate;
      // Chiado magnético de fita + leve vibração de motor
      let sample = (Math.random() * 2 - 1) * 0.035 + Math.sin(2 * Math.PI * 58 * t) * 0.018;

      for (const syl of syllables) {
        if (t >= syl.start && t <= syl.end) {
          const local = (t - syl.start) / (syl.end - syl.start);
          // Envelope assimétrico de voz (ataque rápido, decaimento suave -> soa nitidamente invertido ao reverter!)
          const env = Math.sin(Math.pow(local, 0.55) * Math.PI);
          const glottal = Math.sin(2 * Math.PI * syl.pitch * t);
          const form1 = Math.sin(2 * Math.PI * syl.f1 * t);
          const form2 = Math.sin(2 * Math.PI * syl.f2 * t) * 0.5;
          sample += env * (glottal * 0.22 + form1 * 0.16 + form2 * 0.08);
        }
      }

      data[i] = Math.max(-0.9, Math.min(0.9, sample));
    }

    // Reversão real do AudioBuffer na memória!
    if (isReversed) {
      data.reverse();
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isReversed ? 920 : 1150;
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.value = 0.7;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(ctx.currentTime + 0.04);

    // Quando a fita está na direção normal (invertida de volta), reforça com síntese de voz se disponível
    let utterance = null;
    if (!isReversed && !this.muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        utterance = new SpeechSynthesisUtterance('Doutor Julian Vance. Ativar o... Protocolo.');
        utterance.lang = 'pt-BR';
        utterance.rate = 0.85;
        utterance.pitch = 0.72;
        utterance.volume = 0.75;
        window.speechSynthesis.speak(utterance);
      } catch {
        // fallback silencioso caso o navegador bloqueie speechSynthesis
      }
    }

    let stopped = false;
    const endTimer = setTimeout(() => {
      if (!stopped) {
        stopped = true;
        this.activeStreams.delete(handle);
        if (onEnded) onEnded();
      }
    }, (durationSec + 0.12) * 1000);

    const stop = () => {
      stopped = true;
      clearTimeout(endTimer);
      try { src.stop(); } catch {}
      try { gain.disconnect(); } catch {}
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
      this.activeStreams.delete(handle);
    };

    const handle = { stop, durationSec, isReversed };
    this.activeStreams.add(handle);
    return handle;
  }

  stopAllStreams() {
    for (const s of [...this.activeStreams]) {
      s.stop();
    }
    this.activeStreams.clear();
  }
}

export const audio = new ProceduralAudioEngine();

