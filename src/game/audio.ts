class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durationSec: number,
    delaySec = 0,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08,
    endFreq?: number,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  private noiseBurst(durationSec: number, gainLevel = 0.035, filterFreq = 900) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + durationSec + 0.02);
  }

  honk() {
    this.tone(392, 0.12, 0, 'sawtooth', 0.06);
    this.tone(523.25, 0.12, 0, 'triangle', 0.055);
    this.tone(392, 0.15, 0.16, 'sawtooth', 0.06);
    this.tone(523.25, 0.15, 0.16, 'triangle', 0.055);
  }

  tap() {
    this.tone(640, 0.06, 0, 'sine', 0.06, 760);
  }

  drive() {
    this.tone(110, 0.25, 0, 'sawtooth', 0.028, 165);
    this.tone(165, 0.35, 0.24, 'sawtooth', 0.022, 130);
  }

  steam() {
    this.noiseBurst(0.55, 0.04, 1100);
  }

  squeak() {
    this.tone(920, 0.08, 0, 'sine', 0.07, 1320);
    this.tone(1180, 0.09, 0.09, 'sine', 0.06, 860);
  }

  laser() {
    this.tone(880, 0.18, 0, 'sawtooth', 0.035, 440);
    this.tone(1320, 0.22, 0.04, 'sine', 0.04, 660);
  }

  spring() {
    this.tone(180, 0.18, 0, 'triangle', 0.08, 360);
    this.tone(340, 0.2, 0.1, 'sine', 0.05, 220);
  }

  cryo() {
    this.noiseBurst(0.35, 0.03, 1900);
    this.tone(740, 0.22, 0.05, 'sine', 0.045, 980);
  }

  pickup() {
    this.tone(523.25, 0.09, 0, 'triangle', 0.085);
    this.tone(659.25, 0.09, 0.09, 'triangle', 0.085);
    this.tone(783.99, 0.16, 0.18, 'triangle', 0.095);
  }

  install() {
    this.tone(440, 0.09, 0, 'square', 0.045);
    this.tone(659.25, 0.18, 0.1, 'triangle', 0.09);
  }

  celebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.tone(f, idx === notes.length - 1 ? 0.45 : 0.14, idx * 0.11, 'triangle', 0.095);
    });
    this.noiseBurst(0.7, 0.025, 850);
  }

  teslaArc(intensity = 1) {
    const base = 180 + Math.random() * 260;
    this.tone(base, 0.09, 0, 'sawtooth', 0.032 * intensity, base * 2.4);
    this.noiseBurst(0.08, 0.03 * intensity, 2200 + Math.random() * 1400);
  }

  teleportSnap() {
    // Rising charge then punchy sub-bass vacuum SNAP!
    this.tone(240, 0.18, 0, 'sawtooth', 0.07, 1480);
    this.noiseBurst(0.32, 0.095, 2400);
    this.tone(160, 0.45, 0.05, 'sine', 0.14, 38);
  }

  rocketLaunch() {
    this.noiseBurst(1.1, 0.06, 420);
    this.tone(85, 0.9, 0, 'sawtooth', 0.045, 190);
    this.tone(440, 0.3, 0.55, 'triangle', 0.08, 880);
  }

  godelChord() {
    // Ascending canon-inspired major-9th chime reminiscent of Bach's Musical Offering
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.tone(freq, idx === notes.length - 1 ? 0.72 : 0.34, idx * 0.075, 'triangle', 0.075);
      if (idx % 2 === 0) {
        this.tone(freq * 2, 0.28, idx * 0.075 + 0.02, 'sine', 0.028);
      }
    });
  }
}

export const sfx = new SoundEngine();
