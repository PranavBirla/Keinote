import { useMemo } from 'react';
import { Music2 } from 'lucide-react';
import { usePianoStore } from '../../stores/pianoStore';
import { detectChord } from '../../utils/chordDetection';
import { midiToNoteName } from '../../utils/noteUtils';

export function NoteChordDisplay() {
  const activeMidis = usePianoStore((s) => s.activeMidis);

  const sortedNotes = useMemo(
    () => [...activeMidis].sort((a, b) => a - b).map(midiToNoteName),
    [activeMidis]
  );

  const chord = useMemo(() => detectChord(activeMidis), [activeMidis]);

  return (
    <div className="flex items-center justify-center min-h-[40px] px-4">
      {sortedNotes.length === 0 ? (
        <div className="flex items-center gap-2 text-xs tracking-wide text-[var(--text-secondary)]/85 select-none">
          <Music2 className="w-3.5 h-3.5 opacity-70" />
          <span>Play any key or use A–L on your keyboard</span>
        </div>
      ) : (
        <div className="glass-panel rounded-[var(--radius-pill)] px-4 py-1.5 flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] tracking-wide">
            {sortedNotes.map((note, idx) => (
              <span key={`${note}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <span className="text-[var(--taupe)]/60">|</span>}
                <span>{note}</span>
              </span>
            ))}
          </div>

          {chord && (
            <>
              <div className="h-3.5 w-px bg-[var(--border)]" />
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {chord.name}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] hidden sm:inline">
                  {chord.quality}
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
