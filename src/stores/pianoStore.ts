import { create } from 'zustand';
import type { AudioStatus, PresetId } from '../audio/types/audio';

interface PianoState {
  audioStatus: AudioStatus;
  audioError?: string;
  activeMidis: number[];
  sustain: boolean;
  baseOctave: number;
  preset: PresetId;
  setAudioStatus: (status: AudioStatus, error?: string) => void;
  addActiveMidi: (midi: number) => void;
  removeActiveMidi: (midi: number) => void;
  clearActiveMidis: () => void;
  setSustain: (sustain: boolean) => void;
  setBaseOctave: (octave: number) => void;
  shiftOctave: (delta: number) => void;
  setPreset: (preset: PresetId) => void;
}

export const usePianoStore = create<PianoState>((set) => ({
  audioStatus: 'idle',
  audioError: undefined,
  activeMidis: [],
  sustain: false,
  baseOctave: 4,
  preset: 'grand',

  setAudioStatus: (audioStatus, audioError) => set({ audioStatus, audioError }),

  addActiveMidi: (midi) =>
    set((state) => {
      if (state.activeMidis.includes(midi)) return state;
      return { activeMidis: [...state.activeMidis, midi] };
    }),

  removeActiveMidi: (midi) =>
    set((state) => {
      if (!state.activeMidis.includes(midi)) return state;
      return { activeMidis: state.activeMidis.filter((m) => m !== midi) };
    }),

  clearActiveMidis: () => set({ activeMidis: [] }),

  setSustain: (sustain) => set({ sustain }),

  setBaseOctave: (octave) =>
    set({ baseOctave: Math.min(6, Math.max(1, octave)) }),

  shiftOctave: (delta) =>
    set((state) => ({
      baseOctave: Math.min(6, Math.max(1, state.baseOctave + delta)),
    })),

  setPreset: (preset) => set({ preset }),
}));
