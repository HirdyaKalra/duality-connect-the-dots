(function (global) {
  'use strict';

  const AudioFX = {
    enabled: true,
    ctx: null,

    ensureContext() {
      if (!this.enabled) return null;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    tone(freq, duration = 0.18, type = 'sine', volume = 0.08, delay = 0) {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return;
        const start = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.03);
      } catch (_) {
        // Ignore audio errors in restricted environments
      }
    },

    playLock() {
      this.tone(440, 0.12, 'triangle', 0.07, 0);
      this.tone(587.33, 0.16, 'triangle', 0.07, 0.07);
    },

    playConnect(stepIndex) {
      // C major pentatonic ascending notes for satisfying progression
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const note = scale[stepIndex % scale.length];
      this.tone(note, 0.22, 'sine', 0.09, 0);
      this.tone(note * 1.5, 0.18, 'triangle', 0.04, 0.05);
    },

    playMiss() {
      this.tone(220, 0.16, 'triangle', 0.06, 0);
      this.tone(185, 0.22, 'triangle', 0.05, 0.08);
    },

    playReveal() {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((freq, idx) => {
        this.tone(freq, 0.45, 'sine', 0.07, idx * 0.08);
      });
    }
  };

  global.Duality = global.Duality || {};
  global.Duality.AudioFX = AudioFX;
})(window);
