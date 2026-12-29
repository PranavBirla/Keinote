import { usePianoStore } from '../../stores/pianoStore';

interface SustainControlProps {
  onToggle: () => void;
}

export function SustainControl({ onToggle }: SustainControlProps) {
  const sustain = usePianoStore((s) => s.sustain);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={sustain}
      title="Toggle sustain pedal (Space)"
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-pill)] text-xs font-medium transition-all border ${
        sustain
          ? 'bg-[var(--champagne)]/45 border-[var(--taupe)]/60 text-[var(--text-primary)] shadow-xs'
          : 'bg-white/40 border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/65'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full transition-colors ${
          sustain ? 'bg-[var(--text-primary)]' : 'bg-[var(--taupe)]/45'
        }`}
      />
      <span>Sustain</span>
    </button>
  );
}
