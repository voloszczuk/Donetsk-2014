export class EngineAudio {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;

  unlock(): void {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 55;

    filter.type = 'lowpass';
    filter.frequency.value = 240;

    gain.gain.value = 0.0001;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    this.ctx = ctx;
    this.osc = osc;
    this.gain = gain;
  }

  update(speedAbs: number, throttle: number): void {
    if (!this.ctx || !this.osc || !this.gain) return;
    const now = this.ctx.currentTime;
    const targetFreq = 52 + speedAbs * 4.2 + throttle * 24;
    const targetGain = Math.min(0.06, 0.008 + (speedAbs / 34) * 0.03 + throttle * 0.02);
    this.osc.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.gain.gain.setTargetAtTime(targetGain, now, 0.08);
  }
}
