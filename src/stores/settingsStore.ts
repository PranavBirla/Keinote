import { create } from 'zustand';

export type KeyLabelMode = 'notes' | 'shortcuts' | 'both' | 'hidden';

interface SettingsState {
  volume: number;
  keyLabelMode: KeyLabelMode;
  quietMode: boolean;
  metronomeEnabled: boolean;
  bpm: number;
  currentBeat: number;
  isSettingsOpen: boolean;
  isInstrumentsOpen: boolean;
  isRecordingOpen: boolean;
  setVolume: (volume: number) => void;
  setKeyLabelMode: (mode: KeyLabelMode) => void;
  setQuietMode: (quiet: boolean) => void;
  toggleQuietMode: () => void;
  setMetronomeEnabled: (enabled: boolean) => void;
  setBpm: (bpm: number) => void;
  setCurrentBeat: (beat: number) => void;
  setSettingsOpen: (open: boolean) => void;
  setInstrumentsOpen: (open: boolean) => void;
  setRecordingOpen: (open: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  volume: 0.8,
  keyLabelMode: 'both',
  quietMode: false,
  metronomeEnabled: false,
  bpm: 100,
  currentBeat: -1,
  isSettingsOpen: false,
  isInstrumentsOpen: false,
  isRecordingOpen: false,

  setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
  setKeyLabelMode: (keyLabelMode) => set({ keyLabelMode }),
  setQuietMode: (quietMode) =>
    set({
      quietMode,
      isSettingsOpen: false,
      isInstrumentsOpen: false,
      isRecordingOpen: false,
    }),
  toggleQuietMode: () =>
    set((s) => ({
      quietMode: !s.quietMode,
      isSettingsOpen: false,
      isInstrumentsOpen: false,
      isRecordingOpen: false,
    })),
  setMetronomeEnabled: (metronomeEnabled) =>
    set({ metronomeEnabled, currentBeat: metronomeEnabled ? 0 : -1 }),
  setBpm: (bpm) => set({ bpm: Math.min(220, Math.max(40, bpm)) }),
  setCurrentBeat: (currentBeat) => set({ currentBeat }),
  setSettingsOpen: (isSettingsOpen) =>
    set({ isSettingsOpen, isInstrumentsOpen: false }),
  setInstrumentsOpen: (isInstrumentsOpen) =>
    set({ isInstrumentsOpen, isSettingsOpen: false }),
  setRecordingOpen: (isRecordingOpen) => set({ isRecordingOpen }),
}));
