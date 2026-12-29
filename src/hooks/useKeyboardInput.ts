import { useEffect, useRef } from 'react';
import { usePianoStore } from '../stores/pianoStore';
import { useSettingsStore } from '../stores/settingsStore';
import { getKeyboardMappingForOctave } from '../utils/noteUtils';

interface UseKeyboardInputOptions {
  onNoteOn: (midi: number, velocity?: number) => void;
  onNoteOff: (midi: number) => void;
  onToggleSustain: () => void;
  onSustainChange: (enabled: boolean) => void;
  onReleaseAll: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

export function useKeyboardInput({
  onNoteOn,
  onNoteOff,
  onToggleSustain,
  onSustainChange,
  onReleaseAll,
}: UseKeyboardInputOptions) {
  const baseOctave = usePianoStore((s) => s.baseOctave);
  const pressedKeysRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const mapping = getKeyboardMappingForOctave(baseOctave);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        e.preventDefault();
        onSustainChange(true);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) onToggleSustain();
        return;
      }

      if (e.key === 'Escape') {
        const settings = useSettingsStore.getState();
        if (settings.quietMode) {
          settings.setQuietMode(false);
        } else if (settings.isSettingsOpen) {
          settings.setSettingsOpen(false);
        } else if (settings.isInstrumentsOpen) {
          settings.setInstrumentsOpen(false);
        }
        return;
      }

      const key = e.key.toLowerCase();
      const midi = mapping[key];
      if (midi === undefined) return;

      e.preventDefault();
      if (e.repeat) return;

      if (!pressedKeysRef.current.has(key)) {
        pressedKeysRef.current.set(key, midi);
        onNoteOn(midi, 0.82);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        onSustainChange(e.shiftKey);
        return;
      }
      const key = e.key.toLowerCase();
      const midi = pressedKeysRef.current.get(key);
      if (midi === undefined) return;

      pressedKeysRef.current.delete(key);
      onNoteOff(midi);
    };

    const handleBlur = () => {
      for (const midi of pressedKeysRef.current.values()) {
        onNoteOff(midi);
      }
      pressedKeysRef.current.clear();
      onSustainChange(false);
      onReleaseAll();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [baseOctave, onNoteOn, onNoteOff, onToggleSustain, onSustainChange, onReleaseAll]);
}
