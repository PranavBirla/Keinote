import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { pianoEngine } from '../../audio/engine/PianoEngine';
import { usePianoStore } from '../../stores/pianoStore';

export function AudioStatusOverlay() {
  const audioStatus = usePianoStore((s) => s.audioStatus);
  const audioError = usePianoStore((s) => s.audioError);

  if (audioStatus === 'ready' || audioStatus === 'idle') {
    return null;
  }

  if (audioStatus === 'loading') {
    return (
      <div className="glass-panel rounded-[var(--radius-pill)] px-4 py-2 flex items-center gap-2.5 mx-auto">
        <Loader2 className="w-4 h-4 text-[var(--taupe)] animate-spin" />
        <span className="text-xs font-medium text-[var(--text-secondary)] tracking-wide">
          Tuning Salamander Grand samples…
        </span>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="glass-panel-elevated rounded-[var(--radius-md)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 mx-auto max-w-lg border-[var(--recording-accent)]/40"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-4 h-4 text-[var(--recording-accent)] shrink-0" />
        <div className="text-xs text-[var(--text-primary)]">
          <span className="font-medium">Audio samples unavailable.</span>{' '}
          <span className="text-[var(--text-secondary)]">
            {audioError ?? 'Check your internet connection and retry.'}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => void pianoEngine.retry()}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--champagne-soft)] border border-[var(--taupe)]/50 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--champagne)]/40 transition-colors"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Retry</span>
      </button>
    </div>
  );
}
