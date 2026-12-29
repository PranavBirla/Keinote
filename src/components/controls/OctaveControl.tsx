import { Minus, Plus } from 'lucide-react';
import { usePianoStore } from '../../stores/pianoStore';

export function OctaveControl() {
  const baseOctave = usePianoStore((s) => s.baseOctave);
  const shiftOctave = usePianoStore((s) => s.shiftOctave);

  return (
    <div className="flex items-center gap-1.5 bg-white/40 border border-[var(--border)] rounded-[var(--radius-pill)] px-2 py-1">
      <button
        type="button"
        onClick={() => shiftOctave(-1)}
        disabled={baseOctave <= 1}
        aria-label="Decrease octave"
        title="Octave down"
        className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/80 disabled:opacity-35 disabled:pointer-events-none transition-colors"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>

      <span className="text-xs font-medium text-[var(--text-primary)] tabular-nums px-1 select-none">
        C{baseOctave}–D{baseOctave + 1}
      </span>

      <button
        type="button"
        onClick={() => shiftOctave(1)}
        disabled={baseOctave >= 6}
        aria-label="Increase octave"
        title="Octave up"
        className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/80 disabled:opacity-35 disabled:pointer-events-none transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
