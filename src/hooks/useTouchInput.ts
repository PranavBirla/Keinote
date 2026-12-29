import { useCallback, useEffect, useRef } from 'react';

interface UseTouchInputOptions {
  onNoteOn: (midi: number, velocity?: number) => void;
  onNoteOff: (midi: number) => void;
}

function getMidiAtPoint(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const keyEl = el.closest('[data-midi]') as HTMLElement | null;
  if (!keyEl) return null;
  const raw = keyEl.dataset.midi;
  if (!raw) return null;
  const midi = Number(raw);
  return Number.isFinite(midi) ? midi : null;
}

export function useTouchInput({ onNoteOn, onNoteOff }: UseTouchInputOptions) {
  const activeTouchesRef = useRef<Map<number, number>>(new Map());

  const releaseTouch = useCallback(
    (touchId: number) => {
      const midi = activeTouchesRef.current.get(touchId);
      if (midi === undefined) return;
      activeTouchesRef.current.delete(touchId);

      // Only release note if no other finger is holding the same MIDI key
      const stillHeld = Array.from(activeTouchesRef.current.values()).includes(midi);
      if (!stillHeld) {
        onNoteOff(midi);
      }
    },
    [onNoteOff]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        const midi = getMidiAtPoint(touch.clientX, touch.clientY);
        if (midi !== null) {
          activeTouchesRef.current.set(touch.identifier, midi);
          onNoteOn(midi, 0.85);
        }
      }
    },
    [onNoteOn]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        const prevMidi = activeTouchesRef.current.get(touch.identifier);
        const nextMidi = getMidiAtPoint(touch.clientX, touch.clientY);

        if (prevMidi !== nextMidi) {
          if (prevMidi !== undefined) {
            releaseTouch(touch.identifier);
          }
          if (nextMidi !== null) {
            activeTouchesRef.current.set(touch.identifier, nextMidi);
            onNoteOn(nextMidi, 0.85);
          }
        }
      }
    },
    [onNoteOn, releaseTouch]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        releaseTouch(e.changedTouches[i].identifier);
      }
    },
    [releaseTouch]
  );

  const handleTouchCancel = useCallback(
    (e: React.TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        releaseTouch(e.changedTouches[i].identifier);
      }
    },
    [releaseTouch]
  );

  useEffect(() => {
    const clearAllTouches = () => {
      for (const midi of activeTouchesRef.current.values()) {
        onNoteOff(midi);
      }
      activeTouchesRef.current.clear();
    };

    window.addEventListener('blur', clearAllTouches);
    return () => {
      window.removeEventListener('blur', clearAllTouches);
      clearAllTouches();
    };
  }, [onNoteOff]);

  return {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  };
}
