import assert from 'node:assert/strict';
import test from 'node:test';
import { detectChord } from '../src/utils/chordDetection.ts';
import { createMidiFileBytes } from '../src/utils/midiExport.ts';
import {
  ALL_88_KEYS,
  MAX_MIDI,
  MIN_MIDI,
  getKeyboardMappingForOctave,
  midiToNoteName,
} from '../src/utils/noteUtils.ts';

test('88-key piano generation is musically accurate', () => {
  assert.equal(ALL_88_KEYS.length, 88);
  assert.equal(ALL_88_KEYS.filter((k) => !k.isBlack).length, 52);
  assert.equal(ALL_88_KEYS.filter((k) => k.isBlack).length, 36);
  assert.equal(ALL_88_KEYS[0].midi, MIN_MIDI);
  assert.equal(ALL_88_KEYS[0].note, 'A0');
  assert.equal(ALL_88_KEYS[87].midi, MAX_MIDI);
  assert.equal(ALL_88_KEYS[87].note, 'C8');
  assert.equal(midiToNoteName(60), 'C4');
});

test('keyboard mapping maps A-L and W-P for base octave 4', () => {
  const map = getKeyboardMappingForOctave(4);
  assert.equal(map['a'], 60); // C4
  assert.equal(map['w'], 61); // C#4
  assert.equal(map['s'], 62); // D4
  assert.equal(map['j'], 71); // B4
  assert.equal(map['k'], 72); // C5
  assert.equal(map['p'], 75); // D#5
});

test('chord detection identifies supported chords and ignores non-chords', () => {
  assert.equal(detectChord([60, 64, 67])?.name, 'C');
  assert.equal(detectChord([60, 63, 67])?.name, 'Cm');
  assert.equal(detectChord([60, 63, 66])?.name, 'Cdim');
  assert.equal(detectChord([60, 64, 68])?.name, 'Caug');
  assert.equal(detectChord([60, 62, 67])?.name, 'Csus2');
  assert.equal(detectChord([60, 65, 67])?.name, 'Csus4');
  assert.equal(detectChord([60, 64, 67, 71])?.name, 'Cmaj7');
  assert.equal(detectChord([60, 63, 67, 70])?.name, 'Cm7');
  assert.equal(detectChord([60, 64, 67, 70])?.name, 'C7');
  // Inversion: E4 G4 C5 -> C/E
  assert.equal(detectChord([64, 67, 72])?.name, 'C/E');
  // Too few or dissonant cluster
  assert.equal(detectChord([60, 64]), null);
  assert.equal(detectChord([60, 61, 62]), null);
});

test('MIDI export produces a valid Standard MIDI File header', () => {
  const bytes = createMidiFileBytes([
    { id: '1', midi: 60, velocity: 0.8, startTimeMs: 0, endTimeMs: 500 },
    { id: '2', midi: 64, velocity: 0.75, startTimeMs: 250, endTimeMs: 750 },
  ]);
  assert.ok(bytes.length > 20);
  // "MThd" magic header
  assert.equal(bytes[0], 0x4d);
  assert.equal(bytes[1], 0x54);
  assert.equal(bytes[2], 0x68);
  assert.equal(bytes[3], 0x64);
});
