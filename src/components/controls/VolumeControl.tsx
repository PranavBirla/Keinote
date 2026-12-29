import { Volume2, VolumeX } from 'lucide-react';
import { useSettingsStore } from '../../stores/settingsStore';

export function VolumeControl() {
  const volume = useSettingsStore((s) => s.volume);
  const setVolume = useSettingsStore((s) => s.setVolume);

  const isMuted = volume <= 0.01;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setVolume(isMuted ? 0.8 : 0)}
        aria-label={isMuted ? 'Unmute piano' : 'Mute piano'}
        title={isMuted ? 'Unmute' : 'Mute'}
        className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]/70 transition-colors"
      >
        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(parseFloat(e.target.value))}
        aria-label="Master volume"
        className="w-20 sm:w-24 accent-[var(--taupe)] cursor-pointer h-1.5 rounded-full bg-[var(--border)]"
      />

      <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums w-8 text-right hidden sm:inline">
        {Math.round(volume * 100)}%
      </span>
    </div>
  );
}
