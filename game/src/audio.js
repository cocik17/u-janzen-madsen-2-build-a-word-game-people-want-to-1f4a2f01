// audio.js — procedural sound effects built with WebAudio only. No audio files:
// every sound is a short oscillator/envelope recipe, so the game ships no media.

const NOTE = {
  c5: 523.25,
  d5: 587.33,
  e5: 659.25,
  g5: 783.99,
  a5: 880.0,
  c6: 1046.5,
  e6: 1318.5,
  g6: 1567.98,
};

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  /** Create the AudioContext lazily on the first user gesture. */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.context = new Ctor();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** One oscillator blip with a quick decay envelope. */
  tone(freq, startAt, duration, type = 'sine', volume = 0.16) {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + startAt);
      gain.gain.exponentialRampToValueAtTime(volume, now + startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startAt + duration);
      osc.connect(gain).connect(this.context.destination);
      osc.start(now + startAt);
      osc.stop(now + startAt + duration + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  /** Correct pick: a bright two-note chime. */
  correct() {
    this.tone(NOTE.e5, 0, 0.18, 'sine', 0.18);
    this.tone(NOTE.g5, 0.09, 0.3, 'sine', 0.18);
    this.tone(NOTE.c6, 0.16, 0.35, 'triangle', 0.12);
  }

  /** Wrong pick: a low dull buzz. */
  wrong() {
    this.tone(160, 0, 0.28, 'sawtooth', 0.1);
    this.tone(110, 0.12, 0.32, 'sawtooth', 0.1);
  }

  /** Last-seconds warning tick. */
  tick() {
    this.tone(NOTE.a5, 0, 0.06, 'square', 0.05);
  }

  /** Round start: a short detective knock. */
  knock() {
    this.tone(NOTE.c5, 0, 0.1, 'triangle', 0.12);
    this.tone(NOTE.c5, 0.14, 0.1, 'triangle', 0.12);
  }

  /** Case closed: a rising fanfare. */
  fanfare() {
    const seq = [NOTE.c5, NOTE.e5, NOTE.g5, NOTE.c6, NOTE.e6, NOTE.g6];
    seq.forEach((freq, i) => this.tone(freq, i * 0.11, 0.34, 'triangle', 0.14));
  }
}
