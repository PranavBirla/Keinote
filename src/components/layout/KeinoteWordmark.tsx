import { useEffect, useRef, useState } from 'react';
import { pianoEngine } from '../../audio/engine/PianoEngine';

const WORDMARK_CHORD = [60, 64, 67, 72];

/** Interactive display wordmark: click to hear a short chord on the selected instrument. */
export function KeinoteWordmark() {
  const [playing, setPlaying] = useState(false);
  const releaseRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (releaseRef.current !== null) window.clearTimeout(releaseRef.current);
    WORDMARK_CHORD.forEach((note) => pianoEngine.noteOff(note));
  }, []);

  const playSignature = () => {
    if (releaseRef.current !== null) window.clearTimeout(releaseRef.current);
    setPlaying(true);
    WORDMARK_CHORD.forEach((note) => pianoEngine.noteOn(note, 0.52));
    releaseRef.current = window.setTimeout(() => {
      WORDMARK_CHORD.forEach((note) => pianoEngine.noteOff(note));
      setPlaying(false);
    }, 620);
  };

  return (
    <div className="flex flex-col items-center justify-center pt-3 sm:pt-5 pb-1 sm:pb-2 select-none">
      <button
        type="button"
        onClick={playSignature}
        aria-label="Play the Keinote signature chord"
        title="Play Keinote's signature chord"
        className={`keinote-wordmark relative rounded-md px-4 py-0.5 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--champagne)] ${playing ? 'is-playing' : ''}`}
      >
        <span className="block text-[clamp(3.3rem,7vw,5.8rem)] leading-[0.92] tracking-[-0.055em] text-[var(--text-primary)]">keinote</span>
      </button>
      <span className="mt-2 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[var(--text-secondary)]/75">A little space to play</span>
    </div>
  );
}
