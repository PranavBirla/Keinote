import React from 'react';
import type { KeyLabelMode } from '../../stores/settingsStore';
import type { PianoKeyData } from '../../utils/noteUtils';

interface WhiteKeyProps {
  keyData: PianoKeyData;
  isActive: boolean;
  shortcut?: string;
  labelMode: KeyLabelMode;
  onPointerDown: (midi: number, e: React.PointerEvent) => void;
  onPointerEnter: (midi: number, e: React.PointerEvent) => void;
  onPointerUp: (midi: number, e: React.PointerEvent) => void;
  onPointerLeave: (midi: number, e: React.PointerEvent) => void;
}

export const WhiteKey = React.memo(function WhiteKey({
  keyData,
  isActive,
  shortcut,
  labelMode,
  onPointerDown,
  onPointerEnter,
  onPointerUp,
  onPointerLeave,
}: WhiteKeyProps) {
  const showNote = labelMode === 'notes' || labelMode === 'both';
  const showShortcut = (labelMode === 'shortcuts' || labelMode === 'both') && Boolean(shortcut);
  const isC = keyData.pitchClass === 'C';

  return (
    <button
      type="button"
      data-midi={keyData.midi}
      aria-label={`Piano key ${keyData.note}`}
      aria-pressed={isActive}
      onPointerDown={(e) => onPointerDown(keyData.midi, e)}
      onPointerEnter={(e) => onPointerEnter(keyData.midi, e)}
      onPointerUp={(e) => onPointerUp(keyData.midi, e)}
      onPointerLeave={(e) => onPointerLeave(keyData.midi, e)}
      className={`key-white relative shrink-0 select-none flex flex-col items-center justify-end pb-2.5 sm:pb-3 rounded-b-[10px] border-r border-[var(--border)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--champagne)] ${
        isActive ? 'key-white--active' : ''
      }`}
      style={{
        width: 'var(--white-key-w)',
        height: 'var(--white-key-h)',
      }}
    >
      <div className="flex flex-col items-center gap-0.5 pointer-events-none">
        {showShortcut && (
          <span
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded-[5px] leading-none transition-colors ${
              isActive
                ? 'bg-[var(--champagne)] text-[var(--text-primary)]'
                : 'bg-[var(--surface)]/90 text-[var(--text-secondary)]'
            }`}
          >
            {shortcut}
          </span>
        )}
        {showNote && (
          <span
            className={`text-[10px] sm:text-[11px] tracking-wide leading-tight ${
              isC
                ? 'font-semibold text-[var(--text-primary)]'
                : 'font-normal text-[var(--text-secondary)]'
            }`}
          >
            {keyData.note}
          </span>
        )}
      </div>
    </button>
  );
});
