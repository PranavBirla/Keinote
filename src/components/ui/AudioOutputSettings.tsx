import { useEffect, useState } from 'react';
import { pianoEngine } from '../../audio/engine/PianoEngine';

type OutputDevices = MediaDevices & {
  selectAudioOutput?: (options?: { deviceId?: string }) => Promise<MediaDeviceInfo>;
};

export function AudioOutputSettings() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const refreshDevices = async () => {
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices(all.filter((device) => device.kind === 'audiooutput'));
    } catch {
      setMessage('This browser does not allow listing audio outputs.');
    }
  };

  useEffect(() => {
    void refreshDevices();
    navigator.mediaDevices?.addEventListener?.('devicechange', refreshDevices);
    return () => navigator.mediaDevices?.removeEventListener?.('devicechange', refreshDevices);
  }, []);

  const applyOutput = async () => {
    setBusy(true);
    setMessage('');
    try {
      const media = navigator.mediaDevices as OutputDevices;
      let deviceId = selected;
      if (media.selectAudioOutput) {
        const chosen = await media.selectAudioOutput(selected ? { deviceId: selected } : undefined);
        deviceId = chosen.deviceId;
        setSelected(deviceId);
        await refreshDevices();
      }
      const changed = await pianoEngine.setOutputDevice(deviceId);
      setMessage(changed
        ? 'Output device updated.'
        : 'Per-app output selection is not supported here. Change the output in your operating system.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not change the output device.');
    } finally {
      setBusy(false);
    }
  };

  const canSelect = typeof (navigator.mediaDevices as OutputDevices | undefined)?.selectAudioOutput === 'function';
  const canRoute = typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype;

  return (
    <section className="flex flex-col gap-2 border-t border-[var(--border)]/60 pt-4">
      <div>
        <h3 className="text-xs font-semibold text-[var(--text-primary)]">Audio output</h3>
        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">Choose a playback device when supported by your browser.</p>
      </div>
      <div className="flex gap-2">
        <select value={selected} onChange={(event) => setSelected(event.target.value)} aria-label="Audio output device" className="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-white/65 px-2.5 py-2 text-xs text-[var(--text-primary)]">
          <option value="">System default output</option>
          {devices.filter((device) => device.deviceId && device.deviceId !== 'default').map((device) => (
            <option key={device.deviceId} value={device.deviceId}>{device.label || 'Audio output device'}</option>
          ))}
        </select>
        <button type="button" disabled={busy || (!canRoute && !canSelect)} onClick={() => void applyOutput()} className="rounded-[var(--radius-sm)] bg-[var(--champagne)]/60 px-3 py-2 text-xs font-medium text-[var(--text-primary)] disabled:opacity-50">
          {busy ? 'Applying…' : 'Apply'}
        </button>
      </div>
      <p className="text-[10px] leading-relaxed text-[var(--text-secondary)]">
        {canRoute ? 'Your browser supports per-app audio routing.' : 'Your browser may not support per-app audio routing; the operating system controls the output.'} Bluetooth headphones can introduce noticeable delay. Wired headphones or built-in speakers generally have lower latency.
      </p>
      {message && <p role="status" className="text-[11px] text-[var(--text-secondary)]">{message}</p>}
    </section>
  );
}
