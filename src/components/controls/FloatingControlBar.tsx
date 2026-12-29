import { Eye, EyeOff, Tag } from 'lucide-react';
import { PIANO_PRESETS } from '../../audio/presets/pianoPresets';
import { usePianoStore } from '../../stores/pianoStore';
import { useSettingsStore, type KeyLabelMode } from '../../stores/settingsStore';
import { MetronomeControl } from './MetronomeControl';
import { OctaveControl } from './OctaveControl';
import { SustainControl } from './SustainControl';
import { VolumeControl } from './VolumeControl';

interface FloatingControlBarProps {
  onToggleSustain: () => void;
}

const LABEL_CYCLE: KeyLabelMode[] = ['both', 'notes', 'shortcuts', 'hidden'];
const LABEL_TEXT: Record<KeyLabelMode, string> = {
  both: 'Notes + Keys',
  notes: 'Notes',
  shortcuts: 'Shortcuts',
  hidden: 'Hidden',
};

export function FloatingControlBar({ onToggleSustain }: FloatingControlBarProps) {
  const quietMode = useSettingsStore((s) => s.quietMode);
  const toggleQuietMode = useSettingsStore((s) => s.toggleQuietMode);
  const keyLabelMode = useSettingsStore((s) => s.keyLabelMode);
  const setKeyLabelMode = useSettingsStore((s) => s.setKeyLabelMode);
  const setInstrumentsOpen = useSettingsStore((s) => s.setInstrumentsOpen);
  const preset = usePianoStore((s) => s.preset);

  const cycleLabels = () => {
    const idx = LABEL_CYCLE.indexOf(keyLabelMode);
    setKeyLabelMode(LABEL_CYCLE[(idx + 1) % LABEL_CYCLE.length]);
  };

  if (quietMode) {
    return (
      <div className="glass-panel rounded-[var(--radius-pill)] px-4 py-2 flex items-center gap-3 sm:gap-4 mx-auto">
        <VolumeControl />
        <div className="h-4 w-px bg-[var(--border)]" />
        <SustainControl onToggle={onToggleSustain} />
        <div className="h-4 w-px bg-[var(--border)]" />
        <button
          type="button"
          onClick={toggleQuietMode}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title="Exit Quiet Mode (Esc)"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Exit Quiet</span>
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-[var(--radius-lg)] px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 mx-auto">
      <VolumeControl />

      <div className="hidden sm:block h-5 w-px bg-[var(--border)]" />

      <SustainControl onToggle={onToggleSustain} />

      <OctaveControl />

      <MetronomeControl />

      <div className="hidden md:block h-5 w-px bg-[var(--border)]" />

      <button
        type="button"
        onClick={() => setInstrumentsOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-white/40 border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/70 transition-colors"
        title="Select instrument preset"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--champagne)]" />
        <span>{PIANO_PRESETS[preset].name}</span>
      </button>

      <button
        type="button"
        onClick={cycleLabels}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-white/40 border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/70 transition-colors"
        title="Cycle key label display"
      >
        <Tag className="w-3.5 h-3.5" />
        <span>{LABEL_TEXT[keyLabelMode]}</span>
      </button>

      <button
        type="button"
        onClick={toggleQuietMode}
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-white/40 border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/70 transition-colors"
        title="Enter Quiet Mode"
      >
        <EyeOff className="w-3.5 h-3.5" />
        <span>Quiet</span>
      </button>
    </div>
  );
}
