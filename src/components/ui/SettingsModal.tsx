import { Keyboard, Sliders, X } from 'lucide-react';
import { usePianoStore } from '../../stores/pianoStore';
import { useSettingsStore, type KeyLabelMode } from '../../stores/settingsStore';
import { AudioOutputSettings } from "./AudioOutputSettings";

const LABEL_OPTIONS: { value: KeyLabelMode; label: string; desc: string }[] = [
  { value: 'both', label: 'Notes & Shortcuts', desc: 'Show musical notes and keyboard keys' },
  { value: 'notes', label: 'Note Names Only', desc: 'Show C4, D4, F#4 labels' },
  { value: 'shortcuts', label: 'Shortcuts Only', desc: 'Show A–L and W–P keys' },
  { value: 'hidden', label: 'Hidden', desc: 'Clean, unmarked porcelain & graphite' },
];

export function SettingsModal() {
  const isOpen = useSettingsStore((s) => s.isSettingsOpen);
  const setOpen = useSettingsStore((s) => s.setSettingsOpen);
  const keyLabelMode = useSettingsStore((s) => s.keyLabelMode);
  const setKeyLabelMode = useSettingsStore((s) => s.setKeyLabelMode);
  const baseOctave = usePianoStore((s) => s.baseOctave);
  const setBaseOctave = usePianoStore((s) => s.setBaseOctave);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Keinote Settings"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#49443D]/15 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-panel-elevated w-full max-w-md rounded-[var(--radius-lg)] p-5 sm:p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[var(--taupe)]" />
            <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              Studio Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close settings"
            className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <AudioOutputSettings />

        {/* Key Labels */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Key Labels
          </span>
          <div className="grid grid-cols-2 gap-2">
            {LABEL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setKeyLabelMode(opt.value)}
                className={`text-left p-2.5 rounded-[var(--radius-md)] border transition-all ${
                  keyLabelMode === opt.value
                    ? 'bg-[var(--champagne-soft)] border-[var(--taupe)]'
                    : 'bg-white/45 border-[var(--border)] hover:bg-white/70'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  {opt.label}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                  {opt.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Base Octave */}
        <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Keyboard Base Octave
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              Starting note for key &ldquo;A&rdquo;
            </div>
          </div>
          <div className="flex items-center gap-1">
            {[2, 3, 4, 5].map((oct) => (
              <button
                key={oct}
                type="button"
                onClick={() => setBaseOctave(oct)}
                className={`px-2.5 py-1 rounded-[var(--radius-sm)] text-xs font-medium transition-colors ${
                  baseOctave === oct
                    ? 'bg-[var(--champagne)] text-[var(--text-primary)]'
                    : 'bg-white/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                C{oct}
              </button>
            ))}
          </div>
        </div>

        {/* Shortcuts Reference */}
        <div className="p-3 rounded-[var(--radius-md)] bg-[var(--surface)]/75 border border-[var(--border)]/70 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Keyboard className="w-3.5 h-3.5 text-[var(--taupe)]" />
            <span>Keyboard Shortcuts</span>
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            White keys: <span className="font-medium text-[var(--text-primary)]">A S D F G H J K L</span>
            <br />
            Black keys: <span className="font-medium text-[var(--text-primary)]">W E · T Y U · O P</span>
            <br />
            Sustain pedal: <span className="font-medium text-[var(--text-primary)]">Hold Shift</span> (or toggle with Space) · Exit Quiet Mode: <span className="font-medium text-[var(--text-primary)]">Esc</span>
          </div>
        </div>
      </div>
    </div>
  );
}
