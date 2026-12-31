import { GameState } from './types';

export type SfxName = 'step' | 'click' | 'door' | 'cash' | 'phone' | 'transit' | 'warn' | 'tap';

class AudioEngine {
  ctx: AudioContext | null = null;
  bgmGain: GainNode | null = null;
  sfxGain: GainNode | null = null;
  rainGain: GainNode | null = null;
  rainSource: AudioBufferSourceNode | null = null;
  bgmVol = 0.32;
  sfxVol = 0.55;
  muted = false;
  bgmTimer: number | null = null;
  stepIndex = 0;
  private isRunningCheck: () => boolean = () => false;
  private getStateCheck: () => GameState | null = () => null;
  private isOutdoorCheck: (mapId: string) => boolean = () => false;

  bindCallbacks(
    isRunning: () => boolean,
    getState: () => GameState | null,
    isOutdoor: (mapId: string) => boolean
  ) {
    this.isRunningCheck = isRunning;
    this.getStateCheck = getState;
    this.isOutdoorCheck = isOutdoor;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.bgmGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.rainGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.muted ? 0 : this.bgmVol;
    this.sfxGain.gain.value = this.muted ? 0 : this.sfxVol;
    this.rainGain.gain.value = 0;
    this.bgmGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this.rainGain.connect(this.ctx.destination);
    this.startBGM();
    this.setupRainNoise();
  }

  resume() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  setVolumes(bgm: number, sfx: number, muted: boolean) {
    this.bgmVol = bgm;
    this.sfxVol = sfx;
    this.muted = muted;
    if (this.bgmGain) this.bgmGain.gain.value = muted ? 0 : bgm;
    if (this.sfxGain) this.sfxGain.gain.value = muted ? 0 : sfx;
    this.updateRainAudio();
  }

  private setupRainNoise() {
    if (!this.ctx || !this.rainGain) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 950;
    src.connect(filter);
    filter.connect(this.rainGain);
    src.start();
    this.rainSource = src;
  }

  updateRainAudio() {
    if (!this.rainGain || !this.ctx) return;
    const st = this.getStateCheck();
    const isOutdoor = st ? this.isOutdoorCheck(st.mapId) : false;
    const raining = st ? st.weather === 'Hujan' : false;
    const target = !this.muted && raining ? (isOutdoor ? 0.14 : 0.04) : 0;
    this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.3);
  }

  playNote(
    freq: number,
    dur = 0.45,
    type: OscillatorType = 'triangle',
    vol = 0.12,
    targetGain: GainNode | null = null
  ) {
    if (!this.ctx || this.muted) return;
    const dest = targetGain || this.bgmGain;
    if (!dest) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private startBGM() {
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94]
    ];
    const melody = [523.25, 659.25, 587.33, 440.0, 493.88, 392.0, 440.0, 329.63];
    if (this.bgmTimer) window.clearInterval(this.bgmTimer);
    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || this.muted || !this.isRunningCheck()) return;
      const bar = Math.floor(this.stepIndex / 4) % chords.length;
      const beat = this.stepIndex % 4;
      if (beat === 0) {
        chords[bar].forEach((f, idx) => {
          window.setTimeout(() => this.playNote(f, 1.3, 'sine', 0.09, this.bgmGain), idx * 45);
        });
      }
      if (beat === 1 || beat === 3) {
        const mNote = melody[(this.stepIndex + bar) % melody.length];
        this.playNote(mNote, 0.5, 'triangle', 0.06, this.bgmGain);
      }
      this.stepIndex++;
    }, 520);
  }

  sfx(name: SfxName) {
    if (!this.ctx || this.muted) return;
    if (name === 'step') this.playNote(110 + Math.random() * 25, 0.06, 'triangle', 0.05, this.sfxGain);
    else if (name === 'click') this.playNote(620, 0.07, 'sine', 0.12, this.sfxGain);
    else if (name === 'door') {
      this.playNote(320, 0.1, 'triangle', 0.14, this.sfxGain);
      window.setTimeout(() => this.playNote(420, 0.14, 'triangle', 0.12, this.sfxGain), 70);
    } else if (name === 'cash') {
      this.playNote(880, 0.09, 'sine', 0.15, this.sfxGain);
      window.setTimeout(() => this.playNote(1174, 0.18, 'sine', 0.16, this.sfxGain), 80);
    } else if (name === 'phone') {
      this.playNote(740, 0.08, 'sine', 0.14, this.sfxGain);
      window.setTimeout(() => this.playNote(987, 0.16, 'sine', 0.14, this.sfxGain), 90);
    } else if (name === 'transit') {
      this.playNote(523, 0.14, 'sine', 0.14, this.sfxGain);
      window.setTimeout(() => this.playNote(659, 0.14, 'sine', 0.14, this.sfxGain), 130);
      window.setTimeout(() => this.playNote(784, 0.25, 'sine', 0.15, this.sfxGain), 260);
    } else if (name === 'warn') {
      this.playNote(240, 0.16, 'sawtooth', 0.09, this.sfxGain);
    } else if (name === 'tap') {
      this.playNote(1480, 0.09, 'sine', 0.16, this.sfxGain);
      window.setTimeout(() => this.playNote(1975, 0.16, 'sine', 0.14, this.sfxGain), 95);
    }
  }
}

export const AUDIO = new AudioEngine();
