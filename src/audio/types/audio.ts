export type PresetId =
  | 'grand'
  | 'electric'
  | 'wurlitzer'
  | 'organ'
  | 'violin'
  | 'flute'
  | 'guitar'
  | 'marimba';

export type AudioStatus = 'idle' | 'loading' | 'ready' | 'error';

export type InstrumentCategory = 'Piano' | 'Keyboard' | 'Strings' | 'Wind' | 'Percussion';

export interface PianoPresetConfig {
  id: PresetId;
  name: string;
  tagline: string;
  description: string;
  category: InstrumentCategory;
  /** Optional legacy Tone.js settings retained for compatibility. */
  filterFrequency?: number;
  filterQ?: number;
  eqLow?: number;
  eqMid?: number;
  eqHigh?: number;
  stereoWidth?: number;
  reverbDecay?: number;
  reverbWet?: number;
}
