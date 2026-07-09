// Web Audio synthesized "Happy Birthday to You" melody
// Frequencies (Hz) for notes in C major / G major context
const NOTE_FREQ: Record<string, number> = {
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  REST: 0,
};

interface MelodyNote {
  note: keyof typeof NOTE_FREQ;
  duration: number; // in beats
  syllable?: string;
}

// Happy Birthday melody (in G major, 3/4 time feel)
// Each beat ≈ 0.4s at default tempo
const MELODY: MelodyNote[] = [
  // Line 1: Hap-py birth-day to you
  { note: 'G4', duration: 0.75 }, { note: 'G4', duration: 0.25 },
  { note: 'A4', duration: 1 }, { note: 'G4', duration: 1 },
  { note: 'C5', duration: 1 }, { note: 'B4', duration: 2 },
  // Line 2: Hap-py birth-day to you
  { note: 'G4', duration: 0.75 }, { note: 'G4', duration: 0.25 },
  { note: 'A4', duration: 1 }, { note: 'G4', duration: 1 },
  { note: 'D5', duration: 1 }, { note: 'C5', duration: 2 },
  // Line 3: Hap-py birth-day dear [name]
  { note: 'G4', duration: 0.75 }, { note: 'G4', duration: 0.25 },
  { note: 'G5', duration: 1 }, { note: 'E5', duration: 1 },
  { note: 'C5', duration: 1 }, { note: 'B4', duration: 1 }, { note: 'A4', duration: 2 },
  // Line 4: Hap-py birth-day to you
  { note: 'F5', duration: 0.75 }, { note: 'F5', duration: 0.25 },
  { note: 'E5', duration: 1 }, { note: 'C5', duration: 1 },
  { note: 'D5', duration: 1 }, { note: 'C5', duration: 2 },
  // Short pause before looping
  { note: 'REST', duration: 1 },
];

export class HappyBirthdayPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private isPlaying = false;
  private tempo = 0.38; // seconds per beat
  private volume = 0.25;

  start(volume = 0.25) {
    if (this.isPlaying) return;
    this.volume = volume;
    this.isPlaying = true;

    if (!this.ctx) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.scheduleLoop();
  }

  private scheduleLoop() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;

    const startTime = this.ctx.currentTime + 0.05;
    let t = startTime;

    for (const { note, duration } of MELODY) {
      const durSec = duration * this.tempo;
      if (note !== 'REST') {
        this.playNote(NOTE_FREQ[note], t, durSec);
      }
      t += durSec;
    }

    const loopLength = (t - startTime) * 1000;
    this.timer = window.setTimeout(() => {
      if (this.isPlaying) this.scheduleLoop();
    }, loopLength);
  }

  private playNote(freq: number, startTime: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;

    // Oscillator with a soft triangle + slight sine mix for music-box feel
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq * 2; // octave shimmer

    const gain = this.ctx.createGain();
    const attack = 0.015;
    const release = Math.min(0.18, duration * 0.4);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.6, startTime + attack);
    gain.gain.setValueAtTime(0.6, startTime + duration - release);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.15;

    osc1.connect(gain);
    osc2.connect(osc2Gain).connect(gain);
    gain.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.masterGain) {
      this.masterGain.gain.value = v;
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
    }
  }

  destroy() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
