import { useCallback, useEffect } from 'react';
import { pianoEngine } from '../audio/engine/PianoEngine';
import { usePianoStore } from '../stores/pianoStore';
import { useRecordingStore } from '../stores/recordingStore';
import { useSettingsStore } from '../stores/settingsStore';

export function usePiano() {
  const setAudioStatus = usePianoStore((s) => s.setAudioStatus);
  const addActiveMidi = usePianoStore((s) => s.addActiveMidi);
  const removeActiveMidi = usePianoStore((s) => s.removeActiveMidi);
  const clearActiveMidis = usePianoStore((s) => s.clearActiveMidis);
  const setSustainState = usePianoStore((s) => s.setSustain);
  const preset = usePianoStore((s) => s.preset);
  const volume = useSettingsStore((s) => s.volume);

  // Subscribe to engine status & initialize samples on mount
  useEffect(() => {
    const unsubscribe = pianoEngine.subscribeStatus((status, error) => {
      setAudioStatus(status, error);
    });
    void pianoEngine.init();
    return () => {
      unsubscribe();
    };
  }, [setAudioStatus]);

  // Sync volume
  useEffect(() => {
    pianoEngine.setVolume(volume);
  }, [volume]);

  // Sync preset
  useEffect(() => {
    pianoEngine.setPreset(preset);
  }, [preset]);

  const triggerNoteOn = useCallback(
    (midi: number, velocity = 0.8) => {
      pianoEngine.noteOn(midi, velocity);
      addActiveMidi(midi);
      useRecordingStore.getState().recordNoteOn(midi, velocity);
    },
    [addActiveMidi]
  );

  const triggerNoteOff = useCallback(
    (midi: number) => {
      pianoEngine.noteOff(midi);
      removeActiveMidi(midi);
      useRecordingStore.getState().recordNoteOff(midi);
    },
    [removeActiveMidi]
  );

  const releaseAllNotes = useCallback(() => {
    const active = usePianoStore.getState().activeMidis;
    for (const midi of active) {
      useRecordingStore.getState().recordNoteOff(midi);
    }
    pianoEngine.stopAll();
    clearActiveMidis();
    setSustainState(false);
  }, [clearActiveMidis, setSustainState]);

  const setSustain = useCallback(
    (enabled: boolean) => {
      pianoEngine.setSustain(enabled);
      setSustainState(enabled);
    },
    [setSustainState]
  );

  const toggleSustain = useCallback(() => {
    const next = !usePianoStore.getState().sustain;
    setSustain(next);
  }, [setSustain]);

  return {
    triggerNoteOn,
    triggerNoteOff,
    releaseAllNotes,
    setSustain,
    toggleSustain,
  };
}
