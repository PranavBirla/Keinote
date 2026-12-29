import { useCallback, useEffect, useRef } from 'react';
import { useRecordingStore } from '../stores/recordingStore';
import { downloadMidiFile } from '../utils/midiExport';

interface UseRecordingOptions {
  onNoteOn: (midi: number, velocity?: number) => void;
  onNoteOff: (midi: number) => void;
}

export function useRecording({ onNoteOn, onNoteOff }: UseRecordingOptions) {
  const isRecording = useRecordingStore((s) => s.isRecording);
  const isPlaying = useRecordingStore((s) => s.isPlaying);
  const notes = useRecordingStore((s) => s.notes);
  const recordingDurationMs = useRecordingStore((s) => s.recordingDurationMs);

  const startRec = useRecordingStore((s) => s.startRecording);
  const stopRec = useRecordingStore((s) => s.stopRecording);
  const clearRec = useRecordingStore((s) => s.clearRecording);
  const setIsPlaying = useRecordingStore((s) => s.setIsPlaying);

  const timersRef = useRef<number[]>([]);
  const playingMidisRef = useRef<Set<number>>(new Set());

  const stopPlayback = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];

    for (const midi of playingMidisRef.current) {
      onNoteOff(midi);
    }
    playingMidisRef.current.clear();
    setIsPlaying(false);
  }, [onNoteOff, setIsPlaying]);

  const startRecording = useCallback(() => {
    stopPlayback();
    startRec();
  }, [startRec, stopPlayback]);

  const stopRecording = useCallback(() => {
    stopRec();
  }, [stopRec]);

  const playRecording = useCallback(() => {
    const currentNotes = useRecordingStore.getState().notes;
    if (currentNotes.length === 0) return;

    stopPlayback();
    setIsPlaying(true);

    let maxEndMs = 0;

    for (const note of currentNotes) {
      if (note.endTimeMs > maxEndMs) {
        maxEndMs = note.endTimeMs;
      }

      const onTimer = window.setTimeout(() => {
        playingMidisRef.current.add(note.midi);
        onNoteOn(note.midi, note.velocity);
      }, note.startTimeMs);

      const offTimer = window.setTimeout(() => {
        playingMidisRef.current.delete(note.midi);
        onNoteOff(note.midi);
      }, note.endTimeMs);

      timersRef.current.push(onTimer, offTimer);
    }

    const endTimer = window.setTimeout(() => {
      playingMidisRef.current.clear();
      timersRef.current = [];
      setIsPlaying(false);
    }, maxEndMs + 80);

    timersRef.current.push(endTimer);
  }, [onNoteOn, onNoteOff, setIsPlaying, stopPlayback]);

  const clearRecording = useCallback(() => {
    stopPlayback();
    clearRec();
  }, [clearRec, stopPlayback]);

  const exportMidi = useCallback(() => {
    const currentNotes = useRecordingStore.getState().notes;
    downloadMidiFile(currentNotes);
  }, []);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  return {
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
  };
}
