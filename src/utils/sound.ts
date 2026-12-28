/**
 * Minimal Web Audio API sound engine (muted by default; persists preference in
 * localStorage). Produces a subtle low ambient drone on vortex sections,
 * dampened tactile ticks on interactive controls, and a soft airy whoosh.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private droneGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private enabled = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.enabled = window.localStorage.getItem('lg_audio_enabled') === '1';
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    try {
      window.localStorage.setItem('lg_audio_enabled', next ? '1' : '0');
    } catch {
      // Ignore storage errors in private contexts
    }

    if (next) {
      this.startAmbient();
      this.playTick();
    } else {
      this.stopAmbient();
    }
    return this.enabled;
  }

  public startAmbient(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || this.droneOsc) return;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 58;
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    gain.gain.value = 0.0001;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    gain.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 0.9);
    this.droneOsc = osc;
    this.droneFilter = filter;
    this.droneGain = gain;
  }

  public stopAmbient(): void {
    if (!this.ctx || !this.droneGain || !this.droneOsc) return;
    const now = this.ctx.currentTime;
    try {
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setTargetAtTime(0.0001, now, 0.14);
      const oldOsc = this.droneOsc;
      window.setTimeout(() => {
        try {
          oldOsc.stop();
          oldOsc.disconnect();
        } catch {
          // Already stopped
        }
      }, 450);
    } catch {
      // Ignore cleanup errors
    }
    this.droneOsc = null;
    this.droneGain = null;
    this.droneFilter = null;
  }

  public modulateVelocity(speed: number): void {
    if (!this.enabled || !this.ctx || !this.droneFilter || !this.droneGain) return;
    const clamped = Math.min(1, Math.max(0, speed));
    const now = this.ctx.currentTime;
    this.droneFilter.frequency.setTargetAtTime(140 + clamped * 420, now, 0.12);
    this.droneGain.gain.setTargetAtTime(0.016 + clamped * 0.022, now, 0.12);
  }

  public playTick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playWhoosh(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const duration = 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + duration * 0.7);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }
}

export const soundEngine = new SoundEngine();
