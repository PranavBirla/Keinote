export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export const MIN_MIDI = 21; // A0
export const MAX_MIDI = 108; // C8
export const TOTAL_KEYS = 88;
export const TOTAL_WHITE_KEYS = 52;

export interface PianoKeyData {
  midi: number;
  note: string;
  pitchClass: string;
  octave: number;
  isBlack: boolean;
  /** For white keys: 0..51. For black keys: index of the immediately preceding white key. */
  whiteIndex: number;
}

export function isBlackKeyMidi(midi: number): boolean {
  const pc = midi % 12;
  return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

export function midiToNoteName(midi: number): string {
  const pitchClass = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${pitchClass}${octave}`;
}

export function midiToPitchClass(midi: number): string {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

export function generate88Keys(): PianoKeyData[] {
  const keys: PianoKeyData[] = [];
  let whiteCount = 0;

  for (let midi = MIN_MIDI; midi <= MAX_MIDI; midi++) {
    const isBlack = isBlackKeyMidi(midi);
    const pitchClass = midiToPitchClass(midi);
    const octave = Math.floor(midi / 12) - 1;
    const note = `${pitchClass}${octave}`;

    if (!isBlack) {
      keys.push({
        midi,
        note,
        pitchClass,
        octave,
        isBlack: false,
        whiteIndex: whiteCount,
      });
      whiteCount++;
    } else {
      keys.push({
        midi,
        note,
        pitchClass,
        octave,
        isBlack: true,
        whiteIndex: whiteCount - 1,
      });
    }
  }

  return keys;
}

export const ALL_88_KEYS: readonly PianoKeyData[] = generate88Keys();

/**
 * Original portfolio keyboard layout, preserved exactly:
 * A W S E D F T G Y H U J K O L P ; '
 * maps chromatically from C4 through F5.
 * Octave controls transpose this complete 18-note range.
 */
const KEY_SEMIS: Record<string, number> = {
  a: 0,  w: 1,  s: 2,  e: 3,  d: 4,  f: 5,
  t: 6,  g: 7,  y: 8,  h: 9,  u: 10, j: 11,
  k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17,
};

export function getKeyboardMappingForOctave(baseOctave: number): Record<string, number> {
  const cMidi = (baseOctave + 1) * 12;
  const mapping: Record<string, number> = {};
  for (const [key, semi] of Object.entries(KEY_SEMIS)) {
    const midi = cMidi + semi;
    if (midi >= MIN_MIDI && midi <= MAX_MIDI) mapping[key] = midi;
  }
  return mapping;
}

export function getShortcutForMidi(midi: number, baseOctave: number): string | undefined {
  const diff = midi - (baseOctave + 1) * 12;
  for (const [key, semi] of Object.entries(KEY_SEMIS)) {
    if (semi === diff) return key === ';' || key === "'" ? key : key.toUpperCase();
  }
  return undefined;
}
