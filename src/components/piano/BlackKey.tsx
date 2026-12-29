import React from 'react';
import type { KeyLabelMode } from '../../stores/settingsStore';
import type { PianoKeyData } from '../../utils/noteUtils';

interface BlackKeyProps {
  keyData: PianoKeyData;
  isActive: boolean;
  shortcut?: string;
  labelMode: KeyLabelMode;
  onPointerDown: (midi: number, e: React.PointerEvent) => void;
  onPointerEnter: (midi: number, e: React.PointerEvent) => void;
  onPointerUp: (midi: number, e: React.PointerEvent) => void;
  onPointerLeave: (midi: number, e: React.PointerEvent) => void;
}

export const BlackKey = React.memo(function BlackKey({
  keyData,
  isActive,
  shortcut,
  labelMode,
  onPointerDown,
  onPointerEnter,
  onPointerUp,
  onPointerLeave,
}: BlackKeyProps) {
  const showNote = labelMode === 'notes' || labelMode === 'both';
  const showShortcut = (labelMode === 'shortcuts' || labelMode === 'both') && Boolean(shortcut);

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
      className={`key-black absolute top-0 z-10 select-none flex flex-col items-center justify-end pb-2 rounded-b-[7px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--champagne)] ${
        isActive ? 'key-black--active' : ''
      }`}
      style={{
        width: 'calc(var(--white-key-w) * 0.62)',
        height: 'calc(var(--white-key-h) * 0.61)',
        left: `calc(${keyData.whiteIndex + 1} * var(--white-key-w) - var(--white-key-w) * 0.31)`,
      }}
    >
      <div className="flex flex-col items-center gap-0.5 pointer-events-none">
        {showShortcut && (
          <span
            className={`text-[9px] font-medium px-1 py-0.5 rounded-[4px] leading-none ${
              isActive
                ? 'bg-[var(--champagne)] text-[var(--text-primary)]'
                : 'bg-white/12 text-[#E5DFD5]'
            }`}
          >
            {shortcut}
          </span>
        )}
        {showNote && (
          <span className="text-[8px] sm:text-[9px] tracking-tight text-[#BDB5A9] leading-none">
            {keyData.pitchClass}
          </span>
        )}
      </div>
    </button>
  );
});
