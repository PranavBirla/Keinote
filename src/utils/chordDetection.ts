import { NOTE_NAMES } from './noteUtils.ts';

export interface DetectedChord {
  name: string;
  root: string;
  quality: string;
  bass?: string;
}

interface ChordTemplate {
  intervals: number[];
  suffix: string;
  quality: string;
}

const CHORD_TEMPLATES: ChordTemplate[] = [
  // Seventh chords first (4 notes)
  { intervals: [0, 4, 7, 11], suffix: 'maj7', quality: 'Major 7th' },
  { intervals: [0, 3, 7, 10], suffix: 'm7', quality: 'Minor 7th' },
  { intervals: [0, 4, 7, 10], suffix: '7', quality: 'Dominant 7th' },
  // Triads (3 notes)
  { intervals: [0, 4, 7], suffix: '', quality: 'Major' },
  { intervals: [0, 3, 7], suffix: 'm', quality: 'Minor' },
  { intervals: [0, 3, 6], suffix: 'dim', quality: 'Diminished' },
  { intervals: [0, 4, 8], suffix: 'aug', quality: 'Augmented' },
  { intervals: [0, 2, 7], suffix: 'sus2', quality: 'Suspended 2nd' },
  { intervals: [0, 5, 7], suffix: 'sus4', quality: 'Suspended 4th' },
];

function arraysEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Detects a recognizable chord from currently held MIDI notes.
 * Returns null if fewer than 3 distinct pitch classes are held or no template matches.
 */
export function detectChord(activeMidis: number[]): DetectedChord | null {
  if (activeMidis.length < 3) return null;

  const sorted = [...activeMidis].sort((a, b) => a - b);
  const bassPc = ((sorted[0] % 12) + 12) % 12;

  const uniquePcs = Array.from(new Set(sorted.map((m) => ((m % 12) + 12) % 12)));
  if (uniquePcs.length < 3 || uniquePcs.length > 4) return null;

  // Prefer bass note as root first, then other pitch classes in ascending order
  const candidateRoots = [bassPc, ...uniquePcs.filter((pc) => pc !== bassPc)];

  for (const rootPc of candidateRoots) {
    const normalized = uniquePcs
      .map((pc) => (pc - rootPc + 12) % 12)
      .sort((a, b) => a - b);

    for (const template of CHORD_TEMPLATES) {
      if (arraysEqual(normalized, template.intervals)) {
        const rootName = NOTE_NAMES[rootPc];
        const bassName = NOTE_NAMES[bassPc];
        const isInverted = rootPc !== bassPc;
        const name = isInverted
          ? `${rootName}${template.suffix}/${bassName}`
          : `${rootName}${template.suffix}`;

        return {
          name,
          root: rootName,
          quality: template.quality,
          bass: isInverted ? bassName : undefined,
        };
      }
    }
  }

  return null;
}
