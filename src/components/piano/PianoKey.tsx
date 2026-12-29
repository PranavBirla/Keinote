import React from 'react';
import type { KeyLabelMode } from '../../stores/settingsStore';
import type { PianoKeyData } from '../../utils/noteUtils';
import { BlackKey } from './BlackKey';
import { WhiteKey } from './WhiteKey';

interface PianoKeyProps {
  keyData: PianoKeyData;
  isActive: boolean;
  shortcut?: string;
  labelMode: KeyLabelMode;
  onPointerDown: (midi: number, e: React.PointerEvent) => void;
  onPointerEnter: (midi: number, e: React.PointerEvent) => void;
  onPointerUp: (midi: number, e: React.PointerEvent) => void;
  onPointerLeave: (midi: number, e: React.PointerEvent) => void;
}

export const PianoKey = React.memo(function PianoKey(props: PianoKeyProps) {
  if (props.keyData.isBlack) {
    return <BlackKey {...props} />;
  }
  return <WhiteKey {...props} />;
});
