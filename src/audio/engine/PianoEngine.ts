import { PIANO_PRESETS } from '../presets/pianoPresets';
import type { AudioStatus, PresetId } from '../types/audio';
import { midiToNoteName } from '../../utils/noteUtils';

type StatusListener = (status: AudioStatus, error?: string) => void;
type SmplrInstrument = {
  ready: Promise<void>;
  start: (options: { note: string; velocity: number }) => ((time?: number) => void) | void;
  stop: (note?: number | string) => void;
  dispose: () => void;
  output?: { volume: number };
  setCC?: (controller: number, value: number) => void;
};

type InstrumentEntry = { instrument: SmplrInstrument; ready: Promise<void> };

/** Sample-based instrument engine. All instruments share one Web Audio context. */
export class PianoEngine {
  private context: AudioContext | null = null;
  private instruments = new Map<PresetId, InstrumentEntry>();
  private status: AudioStatus = 'idle';
  private readonly listeners = new Set<StatusListener>();
  private readonly heldMidis = new Set<number>();
  private readonly sustainedMidis = new Set<number>();
  private readonly noteStops = new Map<number, () => void>();
  private currentPreset: PresetId = 'grand';
  private currentVolume = 0.8;
  private isSustained = false;
  private generation = 0;
  private masterGain: GainNode | null = null;
  private noteTokens = new Map<number, number>();

  public subscribeStatus(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => this.listeners.delete(listener);
  }

  private setStatus(status: AudioStatus, error?: string): void {
    this.status = status;
    for (const listener of this.listeners) listener(status, error);
  }

  public getStatus(): AudioStatus { return this.status; }

  /** Browser-reported output estimate, not a physical key-to-ear measurement. */
  public getEstimatedLatencyMs(): number | null {
    if (!this.context) return null;
    return Math.max(0, ((this.context.baseLatency ?? 0) + (this.context.outputLatency ?? 0)) * 1000);
  }

  public async setOutputDevice(deviceId: string): Promise<boolean> {
    const context = this.ensureContext() as AudioContext & { setSinkId?: (id: string) => Promise<void> };
    if (typeof context.setSinkId !== 'function') return false;
    await context.setSinkId(deviceId);
    return true;
  }

  private ensureContext(): AudioContext {
    if (!this.context) {
      const AudioCtor = window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) throw new Error('Web Audio API is not supported in this browser.');
      this.context = new AudioCtor({ latencyHint: 'interactive' });
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = this.currentVolume;
      this.masterGain.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') void this.context.resume();
    return this.context;
  }

  private async createInstrument(id: PresetId): Promise<InstrumentEntry> {
    const existing = this.instruments.get(id);
    if (existing) return existing;

    const context = this.ensureContext();
    const smplr = await import('smplr');
    const storage = typeof window !== 'undefined' && 'caches' in window
      ? smplr.CacheStorage()
      : undefined;
    const destination = this.masterGain ?? context.destination;

    let instrument: SmplrInstrument;
    switch (id) {
      case 'grand':
        instrument = smplr.SplendidGrandPiano(context, { storage, destination, volume: 127 }) as unknown as SmplrInstrument;
        break;
      case 'electric':
        instrument = smplr.ElectricPiano(context, { instrument: 'PianetT', storage, destination, volume: 127, notesToLoad: { fallback: 'nearest' } }) as unknown as SmplrInstrument;
        break;
      case 'wurlitzer':
        instrument = smplr.ElectricPiano(context, { instrument: 'WurlitzerEP200', storage, destination, volume: 127, notesToLoad: { fallback: 'nearest' } }) as unknown as SmplrInstrument;
        break;
      case 'organ':
        instrument = smplr.Soundfont(context, { instrument: 'church_organ', storage, destination, volume: 127 }) as unknown as SmplrInstrument;
        break;
      case 'violin':
        instrument = smplr.Soundfont(context, { instrument: 'violin', storage, destination, volume: 127 }) as unknown as SmplrInstrument;
        break;
      case 'flute':
        instrument = smplr.Soundfont(context, { instrument: 'flute', storage, destination, volume: 127 }) as unknown as SmplrInstrument;
        break;
      case 'guitar':
        instrument = smplr.Soundfont(context, { instrument: 'acoustic_guitar_nylon', storage, destination, volume: 127 }) as unknown as SmplrInstrument;
        break;
      case 'marimba':
        instrument = smplr.Soundfont(context, { instrument: 'marimba', storage, destination, volume: 127 }) as unknown as SmplrInstrument;
        break;
    }

    const entry = { instrument, ready: instrument.ready };
    this.instruments.set(id, entry);
    return entry;
  }

  /** Preload the selected instrument. Called on app mount for the default grand. */
  public async init(): Promise<void> {
    const request = ++this.generation;
    this.setStatus('loading');
    try {
      const entry = await this.createInstrument(this.currentPreset);
      await entry.ready;
      if (request === this.generation) this.setStatus('ready');
    } catch (error) {
      if (request === this.generation) {
        this.setStatus('error', error instanceof Error ? error.message : 'Could not load instrument samples.');
      }
    }
  }

  public async retry(): Promise<void> {
    const old = this.instruments.get(this.currentPreset);
    if (old) {
      old.instrument.dispose();
      this.instruments.delete(this.currentPreset);
    }
    await this.init();
  }

  public noteOn(midi: number, velocity = 0.8): void {
    if (midi < 21 || midi > 108 || typeof window === 'undefined') return;
    const existingStop = this.noteStops.get(midi);
    existingStop?.();
    this.noteStops.delete(midi);
    this.noteTokens.set(midi, (this.noteTokens.get(midi) ?? 0) + 1);
    this.heldMidis.add(midi);
    void this.playNote(midi, velocity);
  }

  private async playNote(midi: number, velocity: number): Promise<void> {
    const selectedId = this.currentPreset;
    const request = this.generation;
    const noteToken = this.noteTokens.get(midi) ?? 0;
    try {
      const entry = await this.createInstrument(selectedId);
      await entry.ready;
      if (request !== this.generation || selectedId !== this.currentPreset) return;
      if (noteToken !== (this.noteTokens.get(midi) ?? 0)) return;
      if (!this.heldMidis.has(midi) && !this.sustainedMidis.has(midi)) return;
      await this.context?.resume();
      const stop = entry.instrument.start({
        note: midiToNoteName(midi),
        velocity: Math.max(1, Math.min(127, Math.round(velocity * 127))),
      });
      if (typeof stop === 'function') this.noteStops.set(midi, () => stop());
      else this.noteStops.set(midi, () => entry.instrument.stop(midi));
    } catch (error) {
      this.setStatus('error', error instanceof Error ? error.message : 'Instrument playback failed.');
    }
  }

  public noteOff(midi: number): void {
    if (!this.heldMidis.has(midi)) return;
    this.heldMidis.delete(midi);
    this.noteTokens.set(midi, (this.noteTokens.get(midi) ?? 0) + 1);
    if (this.isSustained) {
      this.sustainedMidis.add(midi);
      return;
    }
    this.stopNote(midi);
  }

  private stopNote(midi: number): void {
    this.noteStops.get(midi)?.();
    this.noteStops.delete(midi);
    this.instruments.get(this.currentPreset)?.instrument.stop(midi);
  }

  public setSustain(enabled: boolean): void {
    if (this.isSustained === enabled) return;
    this.isSustained = enabled;
    if (!enabled) {
      for (const midi of this.sustainedMidis) this.stopNote(midi);
      this.sustainedMidis.clear();
    }
  }

  public getSustain(): boolean { return this.isSustained; }

  public setVolume(normalizedVolume: number): void {
    this.currentVolume = Math.max(0, Math.min(1, normalizedVolume));
    if (this.masterGain && this.context) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume, this.context.currentTime, 0.025);
    }
  }

  public setPreset(presetId: PresetId): void {
    if (this.currentPreset === presetId) return;
    this.stopAll();
    this.currentPreset = presetId;
    this.generation++;
    void this.init();
  }

  public stopAll(): void {
    for (const stop of this.noteStops.values()) stop();
    this.noteStops.clear();
    for (const entry of this.instruments.values()) entry.instrument.stop();
    this.heldMidis.clear();
    this.sustainedMidis.clear();
    this.isSustained = false;
  }

  public dispose(): void {
    this.stopAll();
    for (const entry of this.instruments.values()) entry.instrument.dispose();
    this.instruments.clear();
    if (this.context && this.context.state !== 'closed') void this.context.close();
    this.context = null;
    this.masterGain = null;
    this.noteTokens.clear();
    this.generation++;
    this.setStatus('idle');
  }
}

export const pianoEngine = new PianoEngine();

export const getInstrumentName = (id: PresetId): string => PIANO_PRESETS[id].name;
