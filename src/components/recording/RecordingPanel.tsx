import { useEffect, useState } from 'react';
import { Circle, Square } from 'lucide-react';
import { useRecording } from '../../hooks/useRecording';
import { useRecordingStore } from '../../stores/recordingStore';
import { PlaybackControls } from './PlaybackControls';

interface RecordingPanelProps {
  onNoteOn: (midi: number, velocity?: number) => void;
  onNoteOff: (midi: number) => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RecordingPanel({ onNoteOn, onNoteOff }: RecordingPanelProps) {
  const {
    isRecording,
    isPlaying,
    notes,
    recordingDurationMs,
    startRecording,
    stopRecording,
    playRecording,
    stopPlayback,
    clearRecording,
    exportMidi,
  } = useRecording({ onNoteOn, onNoteOff });

  const recordingStartMs = useRecordingStore((s) => s.recordingStartMs);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!isRecording || recordingStartMs === null) {
      return;
    }

    const interval = window.setInterval(() => {
      setElapsedMs(performance.now() - recordingStartMs);
    }, 200);

    return () => window.clearInterval(interval);
  }, [isRecording, recordingStartMs]);

  const displayDuration = isRecording ? elapsedMs : recordingDurationMs;

  return (
    <div className="glass-panel rounded-[var(--radius-lg)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 mx-auto w-full max-w-2xl">
      <div className="flex items-center gap-3">
        {isRecording ? (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[var(--radius-pill)] bg-[var(--recording-soft)] border border-[var(--recording-accent)]/45 text-xs font-medium text-[var(--recording-accent)] transition-colors"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={startRecording}
            disabled={isPlaying}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[var(--radius-pill)] bg-white/55 border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/85 disabled:opacity-40 transition-colors"
          >
            <Circle className="w-3 h-3 fill-[var(--recording-accent)] text-[var(--recording-accent)]" />
            <span>Record</span>
          </button>
        )}

        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] tabular-nums">
          {isRecording && (
            <span
              className="w-2 h-2 rounded-full bg-[var(--recording-accent)] animate-calm-pulse"
              aria-hidden="true"
            />
          )}
          <span className="font-medium text-[var(--text-primary)]">
            {formatDuration(displayDuration)}
          </span>
          <span className="text-[var(--border)]">·</span>
          <span>
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </span>
        </div>
      </div>

      <PlaybackControls
        hasNotes={notes.length > 0}
        isRecording={isRecording}
        isPlaying={isPlaying}
        onPlay={playRecording}
        onStopPlayback={stopPlayback}
        onClear={clearRecording}
        onExportMidi={exportMidi}
      />
    </div>
  );
}
