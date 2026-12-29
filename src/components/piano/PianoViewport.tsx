import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import { ALL_88_KEYS, TOTAL_WHITE_KEYS } from '../../utils/noteUtils';

interface PianoViewportProps {
  visibleRange: { startNote: string; endNote: string };
  scrollRatio: number;
  viewportRatio: number;
  onScrollBy: (direction: -1 | 1) => void;
  onScrollToCenter: () => void;
  onSeekRatio: (ratio: number) => void;
}

const WHITE_KEYS = ALL_88_KEYS.filter((k) => !k.isBlack);

export function PianoViewport({
  visibleRange,
  scrollRatio,
  viewportRatio,
  onScrollBy,
  onScrollToCenter,
  onSeekRatio,
}: PianoViewportProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef(0);
  const activePointerRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);

  const thumbWidthPct = Math.min(100, Math.max(12, viewportRatio * 100));
  const maxLeftPct = Math.max(0, 100 - thumbWidthPct);
  const thumbLeftPct = scrollRatio * maxLeftPct;

  const seekFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    const thumbWidth = rect.width * (thumbWidthPct / 100);
    const availableWidth = rect.width - thumbWidth;

    if (availableWidth <= 0) return;

    const pointerX = clientX - rect.left;
    const thumbLeft = Math.min(
      availableWidth,
      Math.max(0, pointerX - dragOffsetRef.current)
    );

    onSeekRatio(thumbLeft / availableWidth);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const track = trackRef.current;
    if (!track) return;

    const thumb = track.querySelector('[data-piano-thumb]');
    const thumbRect = thumb?.getBoundingClientRect();

    const isThumb = thumbRect
      ? e.clientX >= thumbRect.left && e.clientX <= thumbRect.right
      : false;

    if (isThumb && thumbRect) {
      dragOffsetRef.current = e.clientX - thumbRect.left;
    } else {
      dragOffsetRef.current =
        track.getBoundingClientRect().width * (thumbWidthPct / 200);
    }

    activePointerRef.current = e.pointerId;
    track.setPointerCapture(e.pointerId);

    setIsDragging(true);
    seekFromPointer(e.clientX);

    e.preventDefault();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;

    seekFromPointer(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;

    activePointerRef.current = null;
    setIsDragging(false);

    if (trackRef.current?.hasPointerCapture(e.pointerId)) {
      trackRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.02;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSeekRatio(Math.min(1, scrollRatio + step));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSeekRatio(Math.max(0, scrollRatio - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSeekRatio(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSeekRatio(1);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3 px-3 py-2 glass-panel rounded-[var(--radius-md)]">
      <button
        type="button"
        onClick={() => onScrollBy(-1)}
        aria-label="Scroll piano left"
        className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/70 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Interactive 88-key navigation slider */}
      <div
        ref={trackRef}
        role="slider"
        aria-label="Keyboard horizontal position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollRatio * 100)}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative flex-1 h-5 rounded-[6px] bg-[var(--surface)]/80 border border-[var(--border)]/70 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--champagne)]"
      >
        {/* Piano key indicators */}
        <div className="absolute inset-0 flex opacity-45 pointer-events-none">
          {WHITE_KEYS.map((k) => (
            <div
              key={k.midi}
              className={`h-full border-r border-[var(--border)]/60 ${
                k.pitchClass === 'C' ? 'bg-[var(--champagne)]/25' : ''
              }`}
              style={{ width: `${100 / TOTAL_WHITE_KEYS}%` }}
            />
          ))}
        </div>

        {/* Draggable viewport */}
        <div
          data-piano-thumb
          className={`absolute top-0 bottom-0 rounded-[5px] bg-[var(--champagne)]/55 border border-[var(--taupe)]/55 pointer-events-none ${
            isDragging
              ? 'transition-none'
              : 'transition-[left] duration-100 ease-out'
          }`}
          style={{
            width: `${thumbWidthPct}%`,
            left: `${thumbLeftPct}%`,
          }}
        />
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[11px] sm:text-xs font-medium tracking-wide text-[var(--text-secondary)] tabular-nums min-w-[68px] text-center">
          {visibleRange.startNote} – {visibleRange.endNote}
        </span>

        <button
          type="button"
          onClick={onScrollToCenter}
          title="Center on Middle C (C4)"
          aria-label="Center on Middle C"
          className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-[var(--radius-sm)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/70 transition-colors"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>C4</span>
        </button>

        <button
          type="button"
          onClick={() => onScrollBy(1)}
          aria-label="Scroll piano right"
          className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/70 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
