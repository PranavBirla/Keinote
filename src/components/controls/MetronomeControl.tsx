import { useEffect } from 'react';
import { Pause, Play } from 'lucide-react';
import { audioEngine } from '../../audio/engine/AudioEngine';
import { useSettingsStore } from '../../stores/settingsStore';

export function MetronomeControl() {
  const metronomeEnabled = useSettingsStore((s) => s.metronomeEnabled);
  const bpm = useSettingsStore((s) => s.bpm);
  const currentBeat = useSettingsStore((s) => s.currentBeat);
  const setMetronomeEnabled = useSettingsStore((s) => s.setMetronomeEnabled);
  const setBpm = useSettingsStore((s) => s.setBpm);
  const setCurrentBeat = useSettingsStore((s) => s.setCurrentBeat);

  useEffect(() => {
    if (metronomeEnabled) {
      const initialBpm = useSettingsStore.getState().bpm;
      void audioEngine.ensureStarted().then(() => {
        audioEngine.startMetronome(initialBpm, (beat) => {
          setCurrentBeat(beat);
        });
      });
    } else {
      audioEngine.stopMetronome();
    }
    return () => {
      audioEngine.stopMetronome();
    };
  }, [metronomeEnabled, setCurrentBeat]);

  useEffect(() => {
    if (metronomeEnabled) {
      audioEngine.updateMetronomeBpm(bpm);
    }
  }, [bpm, metronomeEnabled]);

  return (
    <div className="flex items-center gap-2 bg-white/40 border border-[var(--border)] rounded-[var(--radius-pill)] px-2.5 py-1">
      <button
        type="button"
        onClick={() => setMetronomeEnabled(!metronomeEnabled)}
        aria-label={metronomeEnabled ? 'Stop metronome' : 'Start metronome'}
        title={metronomeEnabled ? 'Stop metronome' : 'Start metronome'}
        className={`p-1 rounded-full transition-colors ${
          metronomeEnabled
            ? 'bg-[var(--champagne)]/60 text-[var(--text-primary)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/80'
        }`}
      >
        {metronomeEnabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>

      {/* Visual 4-beat indicator */}
      <div className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((b) => {
          const isBeat = metronomeEnabled && currentBeat === b;
          return (
            <span
              key={b}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-75 ${
                isBeat
                  ? b === 0
                    ? 'bg-[var(--text-primary)] scale-125'
                    : 'bg-[var(--taupe)] scale-110'
                  : 'bg-[var(--border)]'
              }`}
            />
          );
        })}
      </div>

      <input
        type="number"
        min={40}
        max={220}
        value={bpm}
        onChange={(e) => {
          const val = parseInt(e.target.value, 10);
          if (!Number.isNaN(val)) setBpm(val);
        }}
        aria-label="Metronome BPM"
        className="w-11 bg-transparent text-xs font-medium text-[var(--text-primary)] tabular-nums text-center focus:outline-none"
      />
      <span className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)] pr-0.5">
        BPM
      </span>
    </div>
  );
}
