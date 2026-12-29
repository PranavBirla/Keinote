import { Check, Sparkles, X } from 'lucide-react';
import { PRESET_LIST } from '../../audio/presets/pianoPresets';
import { usePianoStore } from '../../stores/pianoStore';
import { useSettingsStore } from '../../stores/settingsStore';

export function PresetSelector() {
  const preset = usePianoStore((s) => s.preset);
  const setPreset = usePianoStore((s) => s.setPreset);
  const isOpen = useSettingsStore((s) => s.isInstrumentsOpen);
  const setOpen = useSettingsStore((s) => s.setInstrumentsOpen);
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Choose an instrument"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[rgba(48,43,36,0.48)] backdrop-blur-[18px]"
      onClick={() => setOpen(false)}>
      <div className="glass-panel-elevated w-full max-w-2xl rounded-[var(--radius-lg)] p-3.5 sm:p-5"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--taupe)]" />
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-[var(--text-primary)]">Choose an instrument</h2>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close instrument selector"
            className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
          {PRESET_LIST.map((item) => {
            const selected = preset === item.id;
            return (
              <button key={item.id} type="button" onClick={() => { setPreset(item.id); setOpen(false); }}
                aria-pressed={selected}
                className={`min-h-[52px] sm:min-h-[60px] flex items-center justify-between gap-1.5 text-left px-2.5 sm:px-3 py-2 rounded-[var(--radius-md)] border transition-colors ${selected ? 'bg-[var(--champagne-soft)] border-[var(--taupe)]' : 'bg-white/78 border-[var(--border)] hover:bg-white'}`}>
                <span className="min-w-0 text-[11px] sm:text-sm font-semibold leading-tight text-[var(--text-primary)]">{item.name}</span>
                {selected && <span className="shrink-0 w-4 h-4 rounded-full bg-[var(--champagne)] flex items-center justify-center text-[var(--text-primary)]"><Check className="w-2.5 h-2.5" /></span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
