import pkg from '@tonejs/midi';
const { Midi } = pkg;

export interface RecordedNoteEvent {
  id: string;
  midi: number;
  velocity: number;
  startTimeMs: number;
  endTimeMs: number;
}

export function createMidiFileBytes(notes: RecordedNoteEvent[], bpm = 120): Uint8Array {
  const midi = new Midi();
  midi.header.setTempo(bpm);

  const track = midi.addTrack();
  track.name = 'Keinote Piano';

  const sortedNotes = [...notes].sort((a, b) => a.startTimeMs - b.startTimeMs);

  for (const n of sortedNotes) {
    const durationSec = Math.max(0.05, (n.endTimeMs - n.startTimeMs) / 1000);
    const timeSec = Math.max(0, n.startTimeMs / 1000);
    track.addNote({
      midi: n.midi,
      time: timeSec,
      duration: durationSec,
      velocity: Math.min(1, Math.max(0.05, n.velocity)),
    });
  }

  return midi.toArray();
}

export function downloadMidiFile(notes: RecordedNoteEvent[], filename?: string): void {
  if (notes.length === 0) return;

  const bytes = createMidiFileBytes(notes);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename ?? `keinote-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.mid`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
