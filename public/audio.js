// Synthesized Web Audio engine — zero external files required!
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem('lane_rush_muted') === '1';
      this.coinStreak = 0;
      this.lastCoinTime = 0;
      this.musicTimer = null;
      this.musicStep = 0;
      this.musicActive = false;
      this.engineOsc = null;
      this.engineGain = null;
    }

    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem('lane_rush_muted', this.muted ? '1' : '0');
      if (this.muted) {
        this.stopMusic();
        this.stopEngine();
      }
      return this.muted;
    }

    tone(freq, endFreq, duration, type = 'triangle', volume = 0.14, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noise(duration, volume = 0.14, filterFreq = 900) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const size = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(1.1, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    laneSwitch(dir) {
      const start = dir < 0 ? 280 : 320;
      this.tone(start, start * 1.45, 0.085, 'sine', 0.09);
      this.noise(0.06, 0.04, 1800);
    }

    jump() {
      this.tone(190, 520, 0.18, 'triangle', 0.14);
      this.tone(280, 680, 0.16, 'sine', 0.08, 0.03);
    }

    rampBoost() {
      this.tone(220, 880, 0.28, 'sawtooth', 0.1);
      this.tone(440, 1175, 0.25, 'triangle', 0.1, 0.06);
      this.noise(0.22, 0.09, 2200);
    }

    duck() {
      this.tone(360, 120, 0.12, 'triangle', 0.11);
    }

    coin() {
      const now = performance.now();
      if (now - this.lastCoinTime < 600) {
        this.coinStreak = Math.min(this.coinStreak + 1, 10);
      } else {
        this.coinStreak = 0;
      }
      this.lastCoinTime = now;
      const base = 780 + this.coinStreak * 55;
      this.tone(base, base * 1.25, 0.085, 'sine', 0.11);
      this.tone(base * 1.5, base * 1.5, 0.11, 'triangle', 0.07, 0.04);
    }

    nearMiss() {
      this.tone(520, 980, 0.11, 'triangle', 0.11);
      this.noise(0.14, 0.075, 2400);
    }

    powerUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, n * 1.02, 0.18, 'triangle', 0.11, i * 0.055));
    }

    shieldBreak() {
      this.noise(0.32, 0.18, 2800);
      this.tone(720, 160, 0.28, 'sawtooth', 0.12);
    }

    crash() {
      this.noise(0.45, 0.26, 420);
      this.tone(160, 42, 0.42, 'sawtooth', 0.2);
      this.tone(95, 28, 0.5, 'square', 0.12, 0.04);
    }

    uiClick() {
      this.tone(620, 820, 0.055, 'sine', 0.07);
    }

    startEngine() {
      const ctx = this.ensure();
      if (!ctx || this.engineOsc) return;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(62, ctx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.3);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.engineOsc = osc;
      this.engineGain = gain;
    }

    updateEngine(speedRatio, turbo) {
      if (!this.engineOsc || !this.ctx || this.muted) return;
      const freq = 58 + speedRatio * 74 + (turbo ? 42 : 0);
      this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.08);
      this.engineGain.gain.setTargetAtTime(turbo ? 0.048 : 0.028, this.ctx.currentTime, 0.1);
    }

    stopEngine() {
      if (!this.engineOsc) return;
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch (_) {}
      this.engineOsc = null;
      this.engineGain = null;
    }

    startMusic() {
      if (this.muted || this.musicActive) return;
      this.musicActive = true;
      const bass = [130.81, 130.81, 164.81, 164.81, 146.83, 146.83, 196.0, 174.61];
      const lead = [523.25, 0, 659.25, 587.33, 523.25, 0, 392.0, 440.0];
      const tick = () => {
        if (!this.musicActive || this.muted) return;
        const idx = this.musicStep % 8;
        this.tone(bass[idx], bass[idx] * 0.98, 0.17, 'triangle', 0.038);
        if (lead[idx]) {
          this.tone(lead[idx], lead[idx], 0.11, 'sine', 0.02);
        }
        if (idx % 2 === 1) {
          this.noise(0.035, 0.018, 6500);
        }
        this.musicStep++;
      };
      tick();
      this.musicTimer = setInterval(tick, 185);
    }

    stopMusic() {
      this.musicActive = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  window.SoundEngine = new SoundEngine();
})();
