import * as Tone from 'tone';
import type { PianoPresetConfig } from '../types/audio';

// Legacy Tone.js effects module. The current sample-based engine does not use
// this chain, but keeping safe defaults makes the module type-safe if reused.
const DEFAULTS = {
  filterFrequency: 12000,
  filterQ: 0.7,
  eqLow: 0,
  eqMid: 0,
  eqHigh: 0,
  stereoWidth: 0.2,
  reverbDecay: 1.4,
  reverbWet: 0.08,
};

export class AudioEffectsChain {
  public readonly input: Tone.Gain;
  private readonly filter: Tone.Filter;
  private readonly eq: Tone.EQ3;
  private readonly widener: Tone.StereoWidener;
  private readonly reverb: Tone.Reverb;
  private readonly masterVolume: Tone.Volume;

  constructor(initialPreset: PianoPresetConfig, initialVolume = 0.8) {
    const settings = { ...DEFAULTS, ...initialPreset };
    this.input = new Tone.Gain(1);
    this.filter = new Tone.Filter({ type: 'lowpass', frequency: settings.filterFrequency, Q: settings.filterQ });
    this.eq = new Tone.EQ3({ low: settings.eqLow, mid: settings.eqMid, high: settings.eqHigh });
    this.widener = new Tone.StereoWidener(settings.stereoWidth);
    this.reverb = new Tone.Reverb({ decay: settings.reverbDecay, wet: settings.reverbWet, preDelay: 0.02 });
    this.masterVolume = new Tone.Volume(this.normalizedToDb(initialVolume));
    this.input.chain(this.filter, this.eq, this.widener, this.reverb, this.masterVolume, Tone.getDestination());
  }

  private normalizedToDb(volume: number): number {
    if (volume <= 0.001) return -Infinity;
    return 20 * Math.log10(Math.min(1, Math.max(0.001, volume)));
  }

  public setVolume(normalizedVolume: number): void {
    this.masterVolume.volume.rampTo(this.normalizedToDb(normalizedVolume), 0.04);
  }

  public applyPreset(preset: PianoPresetConfig): void {
    const settings = { ...DEFAULTS, ...preset };
    this.filter.frequency.rampTo(settings.filterFrequency, 0.15);
    this.filter.Q.rampTo(settings.filterQ, 0.15);
    this.eq.low.rampTo(settings.eqLow, 0.15);
    this.eq.mid.rampTo(settings.eqMid, 0.15);
    this.eq.high.rampTo(settings.eqHigh, 0.15);
    this.widener.width.rampTo(settings.stereoWidth, 0.15);
    this.reverb.decay = settings.reverbDecay;
    this.reverb.wet.rampTo(settings.reverbWet, 0.15);
  }

  public dispose(): void {
    this.input.dispose(); this.filter.dispose(); this.eq.dispose();
    this.widener.dispose(); this.reverb.dispose(); this.masterVolume.dispose();
  }
}
