import { create } from 'zustand';
import type { RecordedNoteEvent } from '../utils/midiExport';

interface OpenNote {
  startTimeMs: number;
  velocity: number;
}

interface RecordingState {
  isRecording: boolean;
  isPlaying: boolean;
  recordingStartMs: number | null;
  recordingDurationMs: number;
  notes: RecordedNoteEvent[];
  openNotes: Record<number, OpenNote>;
  startRecording: () => void;
  stopRecording: () => void;
  recordNoteOn: (midi: number, velocity: number) => void;
  recordNoteOff: (midi: number) => void;
  clearRecording: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
}

let noteCounter = 0;

export const useRecordingStore = create<RecordingState>((set, get) => ({
  isRecording: false,
  isPlaying: false,
  recordingStartMs: null,
  recordingDurationMs: 0,
  notes: [],
  openNotes: {},

  startRecording: () => {
    set({
      isRecording: true,
      isPlaying: false,
      recordingStartMs: performance.now(),
      recordingDurationMs: 0,
      notes: [],
      openNotes: {},
    });
  },

  stopRecording: () => {
    const state = get();
    if (!state.isRecording || state.recordingStartMs === null) return;

    const now = performance.now();
    const endTimeMs = Math.max(0, now - state.recordingStartMs);

    const closedNotes: RecordedNoteEvent[] = Object.entries(state.openNotes).map(
      ([midiStr, open]) => ({
        id: `rec-${++noteCounter}`,
        midi: Number(midiStr),
        velocity: open.velocity,
        startTimeMs: open.startTimeMs,
        endTimeMs: Math.max(open.startTimeMs + 40, endTimeMs),
      })
    );

    const allNotes = [...state.notes, ...closedNotes].sort(
      (a, b) => a.startTimeMs - b.startTimeMs
    );

    set({
      isRecording: false,
      recordingStartMs: null,
      recordingDurationMs: endTimeMs,
      notes: allNotes,
      openNotes: {},
    });
  },

  recordNoteOn: (midi, velocity) => {
    const state = get();
    if (!state.isRecording || state.recordingStartMs === null) return;

    const timeMs = Math.max(0, performance.now() - state.recordingStartMs);
    set((s) => ({
      openNotes: {
        ...s.openNotes,
        [midi]: { startTimeMs: timeMs, velocity },
      },
    }));
  },

  recordNoteOff: (midi) => {
    const state = get();
    if (!state.isRecording || state.recordingStartMs === null) return;

    const open = state.openNotes[midi];
    if (!open) return;

    const endTimeMs = Math.max(
      open.startTimeMs + 30,
      performance.now() - state.recordingStartMs
    );

    const completed: RecordedNoteEvent = {
      id: `rec-${++noteCounter}`,
      midi,
      velocity: open.velocity,
      startTimeMs: open.startTimeMs,
      endTimeMs,
    };

    set((s) => {
      const restOpen = { ...s.openNotes };
      delete restOpen[midi];
      return {
        notes: [...s.notes, completed],
        openNotes: restOpen,
        recordingDurationMs: Math.max(s.recordingDurationMs, endTimeMs),
      };
    });
  },

  clearRecording: () => {
    set({
      isRecording: false,
      isPlaying: false,
      recordingStartMs: null,
      recordingDurationMs: 0,
      notes: [],
      openNotes: {},
    });
  },

  setIsPlaying: (isPlaying) => set({ isPlaying }),
}));
