import { useEffect, useState } from 'react';
import { pianoEngine } from '../../audio/engine/PianoEngine';
import { usePianoStore } from '../../stores/pianoStore';

export function LatencyIndicator() {
  const noteCount = usePianoStore((state) => state.activeMidis.length);
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setLatency(pianoEngine.getEstimatedLatencyMs());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [noteCount]);

  if (latency === null) return null;
  return (
    <div className="fixed right-4 top-4 z-50 rounded-full border border-[var(--border)] bg-white/65 px-2.5 py-1 text-[10px] font-medium tabular-nums text-[var(--text-secondary)] shadow-sm backdrop-blur-sm" title="Browser-reported output-latency estimate. This is not a direct measurement of key-to-ear response time.">
      ~{Math.round(latency)} ms
    </div>
  );
}
