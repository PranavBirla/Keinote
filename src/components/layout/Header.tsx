import { useEffect, useState } from 'react';
import { Circle, Maximize2, Minimize2, Settings, Sparkles } from 'lucide-react';
import { PIANO_PRESETS } from '../../audio/presets/pianoPresets';
import { usePianoStore } from '../../stores/pianoStore';
import { useRecordingStore } from '../../stores/recordingStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { LatencyIndicator } from '../ui/LatencyIndicator';

export function Header() {
  const quietMode = useSettingsStore((s) => s.quietMode);
  const isRecordingOpen = useSettingsStore((s) => s.isRecordingOpen);
  const setRecordingOpen = useSettingsStore((s) => s.setRecordingOpen);
  const setInstrumentsOpen = useSettingsStore((s) => s.setInstrumentsOpen);
  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);
  const preset = usePianoStore((s) => s.preset);
  const isRecording = useRecordingStore((s) => s.isRecording);
  const noteCount = useRecordingStore((s) => s.notes.length);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch { /* Fullscreen may be blocked by browser policy. */ }
  };

  if (quietMode) return null;

  return (
    <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4">
      <div className="flex items-center justify-between gap-3">
        <LatencyIndicator />
      </div>

      <nav aria-label="Studio navigation" className="mt-2 flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
        <button type="button" onClick={() => setInstrumentsOpen(true)}
          className="glass-panel inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] text-xs font-medium text-[var(--text-primary)] hover:bg-white/75 transition-colors">
          <Sparkles className="w-3.5 h-3.5 text-[var(--taupe)]" />
          <span className="hidden sm:inline">{PIANO_PRESETS[preset].name}</span>
          <span className="sm:hidden">Sound</span>
        </button>
        <button type="button" onClick={() => setRecordingOpen(!isRecordingOpen)} aria-expanded={isRecordingOpen}
          className={`glass-panel inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] text-xs font-medium transition-colors ${isRecordingOpen || isRecording ? 'border-[var(--taupe)] bg-[var(--champagne-soft)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/75'}`}>
          <Circle className={`w-2.5 h-2.5 ${isRecording ? 'fill-[var(--recording-accent)] text-[var(--recording-accent)] animate-calm-pulse' : noteCount > 0 ? 'fill-[var(--taupe)] text-[var(--taupe)]' : 'text-[var(--taupe)]'}`} />
          <span>Record</span>
        </button>
        <button type="button" onClick={() => setSettingsOpen(true)} aria-label="Open settings" title="Settings"
          className="glass-panel p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/75 transition-colors">
          <Settings className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => void toggleFullscreen()} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          className="glass-panel p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/75 transition-colors">
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </nav>
    </header>
  );
}
