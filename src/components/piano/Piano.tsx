import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTouchInput } from '../../hooks/useTouchInput';
import { usePianoStore } from '../../stores/pianoStore';
import { useSettingsStore } from '../../stores/settingsStore';
import {
  ALL_88_KEYS,
  TOTAL_WHITE_KEYS,
  getShortcutForMidi,
} from '../../utils/noteUtils';
import { PianoKey } from './PianoKey';
import { PianoViewport } from './PianoViewport';

interface PianoProps {
  onNoteOn: (midi: number, velocity?: number) => void;
  onNoteOff: (midi: number) => void;
}

const WHITE_KEYS = ALL_88_KEYS.filter((k) => !k.isBlack);
const BLACK_KEYS = ALL_88_KEYS.filter((k) => k.isBlack);

export function Piano({ onNoteOn, onNoteOff }: PianoProps) {
  const activeMidis = usePianoStore((s) => s.activeMidis);
  const baseOctave = usePianoStore((s) => s.baseOctave);
  const keyLabelMode = useSettingsStore((s) => s.keyLabelMode);
  const quietMode = useSettingsStore((s) => s.quietMode);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isMouseDownRef = useRef(false);
  const mouseHeldMidiRef = useRef<number | null>(null);

  const [scrollMetrics, setScrollMetrics] = useState({
    scrollRatio: 0.4,
    viewportRatio: 0.35,
    startNote: 'C3',
    endNote: 'B5',
  });

  const activeSet = useMemo(() => new Set(activeMidis), [activeMidis]);

  const updateScrollMetrics = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const scrollRatio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    const viewportRatio = Math.min(1, el.clientWidth / Math.max(1, el.scrollWidth));

    const whiteKeyWidth = el.scrollWidth / TOTAL_WHITE_KEYS;
    const firstWhiteIdx = Math.min(
      TOTAL_WHITE_KEYS - 1,
      Math.max(0, Math.floor(el.scrollLeft / whiteKeyWidth))
    );
    const lastWhiteIdx = Math.min(
      TOTAL_WHITE_KEYS - 1,
      Math.max(
        firstWhiteIdx,
        Math.floor((el.scrollLeft + el.clientWidth - 4) / whiteKeyWidth)
      )
    );

    setScrollMetrics({
      scrollRatio,
      viewportRatio,
      startNote: WHITE_KEYS[firstWhiteIdx]?.note ?? 'A0',
      endNote: WHITE_KEYS[lastWhiteIdx]?.note ?? 'C8',
    });
  }, []);

  const scrollToOctave = useCallback((octave: number, smooth = true) => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const targetMidi = (octave + 1) * 12; // C of target octave
    const targetKey = WHITE_KEYS.find((k) => k.midi >= targetMidi);
    if (!targetKey) return;

    const whiteKeyWidth = el.scrollWidth / TOTAL_WHITE_KEYS;
    // Place the target octave's C slightly left of center so A-L keys are comfortably visible
    const targetLeft =
      targetKey.whiteIndex * whiteKeyWidth - el.clientWidth * 0.28;

    el.scrollTo({
      left: Math.max(0, Math.min(el.scrollWidth - el.clientWidth, targetLeft)),
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  // Center on C4 initially
  useEffect(() => {
    scrollToOctave(4, false);
    updateScrollMetrics();
  }, [scrollToOctave, updateScrollMetrics]);

  // Smoothly scroll when octave changes
  useEffect(() => {
    scrollToOctave(baseOctave, true);
  }, [baseOctave, scrollToOctave]);

  // Keep metrics synced on resize
  useEffect(() => {
    const onResize = () => updateScrollMetrics();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateScrollMetrics]);

  // Global mouse-up guard to prevent stuck notes
  useEffect(() => {
    const handleGlobalPointerUp = () => {
      isMouseDownRef.current = false;
      if (mouseHeldMidiRef.current !== null) {
        onNoteOff(mouseHeldMidiRef.current);
        mouseHeldMidiRef.current = null;
      }
    };
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerUp);
    };
  }, [onNoteOff]);

  const handlePointerDown = useCallback(
    (midi: number, e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      e.preventDefault();
      isMouseDownRef.current = true;
      mouseHeldMidiRef.current = midi;
      onNoteOn(midi, 0.82);
    },
    [onNoteOn]
  );

  const handlePointerEnter = useCallback(
    (midi: number, e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!isMouseDownRef.current) return;
      if (mouseHeldMidiRef.current !== null && mouseHeldMidiRef.current !== midi) {
        onNoteOff(mouseHeldMidiRef.current);
      }
      mouseHeldMidiRef.current = midi;
      onNoteOn(midi, 0.78);
    },
    [onNoteOn, onNoteOff]
  );

  const handlePointerUp = useCallback(
    (midi: number, e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isMouseDownRef.current = false;
      if (mouseHeldMidiRef.current === midi) {
        mouseHeldMidiRef.current = null;
      }
      onNoteOff(midi);
    },
    [onNoteOff]
  );

  const handlePointerLeave = useCallback(
    (midi: number, e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (isMouseDownRef.current && mouseHeldMidiRef.current === midi) {
        onNoteOff(midi);
        mouseHeldMidiRef.current = null;
      }
    },
    [onNoteOff]
  );

  const {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  } = useTouchInput({ onNoteOn, onNoteOff });

  const handleScrollBy = useCallback((direction: -1 | 1) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const step = Math.max(200, el.clientWidth * 0.45);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }, []);

  const handleSeekRatio = useCallback((ratio: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollTo({ left: ratio * maxScroll, behavior: 'smooth' });
  }, []);

  return (
    <section
      aria-label="88-Key Virtual Piano"
      className="w-full flex flex-col gap-2.5"
    >
      {/* Horizontal navigation bar */}
      {!quietMode && (
        <PianoViewport
          visibleRange={{
            startNote: scrollMetrics.startNote,
            endNote: scrollMetrics.endNote,
          }}
          scrollRatio={scrollMetrics.scrollRatio}
          viewportRatio={scrollMetrics.viewportRatio}
          onScrollBy={handleScrollBy}
          onScrollToCenter={() => scrollToOctave(4, true)}
          onSeekRatio={handleSeekRatio}
        />
      )}

      {/* Piano Cabinet */}
      <div
        className="relative rounded-[var(--radius-lg)] p-2 sm:p-3 bg-gradient-to-b from-[#DFD8CA] to-[#ECE7DC] border border-[var(--border)] shadow-[0_20px_50px_rgba(73,68,61,0.12),inset_0_1px_0_rgba(255,255,255,0.6)]"
        style={
          {
            '--white-key-w': 'clamp(38px, 4.4vw, 44px)',
            '--white-key-h': quietMode
              ? 'clamp(205px, 32vh, 276px)'
              : 'clamp(185px, 28vh, 248px)',
          } as React.CSSProperties
        }
      >
        {/* Subtle felt rail above keys */}
        <div className="h-1.5 w-full rounded-t-[8px] bg-gradient-to-r from-[#8B6F5C]/70 via-[#A68872]/80 to-[#8B6F5C]/70 mb-0.5 shadow-inner" />

        {/* Scrollable 88-key bed */}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollMetrics}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="relative overflow-x-auto overflow-y-hidden rounded-b-[10px] pb-1"
          style={{ touchAction: 'none' }}
        >
          <div
            className="relative flex"
            style={{ width: `calc(${TOTAL_WHITE_KEYS} * var(--white-key-w))` }}
          >
            {WHITE_KEYS.map((keyData) => (
              <PianoKey
                key={keyData.midi}
                keyData={keyData}
                isActive={activeSet.has(keyData.midi)}
                shortcut={getShortcutForMidi(keyData.midi, baseOctave)}
                labelMode={keyLabelMode}
                onPointerDown={handlePointerDown}
                onPointerEnter={handlePointerEnter}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerLeave}
              />
            ))}

            {BLACK_KEYS.map((keyData) => (
              <PianoKey
                key={keyData.midi}
                keyData={keyData}
                isActive={activeSet.has(keyData.midi)}
                shortcut={getShortcutForMidi(keyData.midi, baseOctave)}
                labelMode={keyLabelMode}
                onPointerDown={handlePointerDown}
                onPointerEnter={handlePointerEnter}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerLeave}
              />
            ))}
          </div>
        </div>

        {/* Subtle maker's mark integrated into the piano cabinet, below the keys. */}
        <div className="mt-1.5 flex items-center justify-end px-1 pb-0.5">
          <span className="text-[9px] sm:text-[10px] tracking-[0.045em] text-[#766B5E]/75">
            A product by{' '}
            <a
              href="https://thelastcommit.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#665A4D]/85 underline decoration-[#A99A84]/55 underline-offset-[3px] transition-colors hover:text-[#3F3932] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99A84]"
            >
              The Last Commit
            </a>
          </span>
        </div>
      </div>
    </section>
  );
}
