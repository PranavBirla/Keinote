import { Download, Play, Square, Trash2 } from 'lucide-react';

interface PlaybackControlsProps {
  hasNotes: boolean;
  isRecording: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  onStopPlayback: () => void;
  onClear: () => void;
  onExportMidi: () => void;
}

export function PlaybackControls({
  hasNotes,
  isRecording,
  isPlaying,
  onPlay,
  onStopPlayback,
  onClear,
  onExportMidi,
}: PlaybackControlsProps) {
  return (
    <div className="flex items-center gap-2">
      {isPlaying ? (
        <button
          type="button"
          onClick={onStopPlayback}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-[var(--champagne)]/45 border border-[var(--taupe)]/60 text-xs font-medium text-[var(--text-primary)] transition-colors"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
          <span>Stop</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onPlay}
          disabled={!hasNotes || isRecording}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-white/50 border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/80 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Play</span>
        </button>
      )}

      <button
        type="button"
        onClick={onExportMidi}
        disabled={!hasNotes || isRecording}
        title="Export as Standard MIDI (.mid)"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-white/50 border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/80 disabled:opacity-40 disabled:pointer-events-none transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        <span>MIDI</span>
      </button>

      <button
        type="button"
        onClick={onClear}
        disabled={!hasNotes || isRecording}
        aria-label="Clear recording"
        title="Clear recording"
        className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--recording-accent)] hover:bg-[var(--recording-soft)] disabled:opacity-35 disabled:pointer-events-none transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
