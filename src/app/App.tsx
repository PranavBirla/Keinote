import { FloatingControlBar } from '../components/controls/FloatingControlBar';
import { PresetSelector } from '../components/controls/PresetSelector';
import { StudioLayout } from '../components/layout/StudioLayout';
import { Piano } from '../components/piano/Piano';
import { RecordingPanel } from '../components/recording/RecordingPanel';
import { AudioStatusOverlay } from '../components/ui/AudioStatusOverlay';
import { NoteChordDisplay } from '../components/ui/NoteChordDisplay';
import { LatencyIndicator } from '../components/ui/LatencyIndicator';
import { KeinoteWordmark } from '../components/layout/KeinoteWordmark';
import { SettingsModal } from '../components/ui/SettingsModal';
import { useKeyboardInput } from '../hooks/useKeyboardInput';
import { usePiano } from '../hooks/usePiano';
import { useSettingsStore } from '../stores/settingsStore';

export function App() {
  const {
    triggerNoteOn,
    triggerNoteOff,
    releaseAllNotes,
    toggleSustain,
    setSustain,
  } = usePiano();

  const quietMode = useSettingsStore((s) => s.quietMode);
  const isRecordingOpen = useSettingsStore((s) => s.isRecordingOpen);

  useKeyboardInput({
    onNoteOn: triggerNoteOn,
    onNoteOff: triggerNoteOff,
    onToggleSustain: toggleSustain,
    onSustainChange: setSustain,
    onReleaseAll: releaseAllNotes,
  });

  return (
    <StudioLayout>
      <AudioStatusOverlay />
      <NoteChordDisplay />
      <LatencyIndicator />

      {!quietMode && isRecordingOpen && (
        <RecordingPanel onNoteOn={triggerNoteOn} onNoteOff={triggerNoteOff} />
      )}

      {/* Brand sits above the main control bar, never between controls and keys. */}
      {!quietMode && <KeinoteWordmark />}
      <FloatingControlBar onToggleSustain={toggleSustain} />

      <Piano onNoteOn={triggerNoteOn} onNoteOff={triggerNoteOff} />
      <PresetSelector />
      <SettingsModal />
    </StudioLayout>
  );
}

export default App;
