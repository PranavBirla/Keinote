import type { PianoPresetConfig, PresetId } from '../types/audio';

/** These entries describe real sampled instruments loaded by PianoEngine via smplr. */
export const PIANO_PRESETS: Record<PresetId, PianoPresetConfig> = {
  grand: {
    id: 'grand', name: 'Grand Piano', tagline: 'Acoustic piano', category: 'Piano',
    description: 'A sampled Steinway-style grand piano with expressive velocity layers.',
  },
  electric: {
    id: 'electric', name: 'Electric Piano', tagline: 'Warm & mellow', category: 'Keyboard',
    description: 'A sampled Hohner Pianet T electric piano.',
  },
  wurlitzer: {
    id: 'wurlitzer', name: 'Wurlitzer', tagline: 'Vintage electric', category: 'Keyboard',
    description: 'A sampled Wurlitzer EP200 with a distinctive vintage character.',
  },
  organ: {
    id: 'organ', name: 'Church Organ', tagline: 'Full & sustained', category: 'Keyboard',
    description: 'A sampled church organ with a sustained tone.',
  },
  violin: {
    id: 'violin', name: 'Violin', tagline: 'Expressive strings', category: 'Strings',
    description: 'A sampled orchestral violin sound.',
  },
  flute: {
    id: 'flute', name: 'Flute', tagline: 'Light & airy', category: 'Wind',
    description: 'A sampled concert flute sound.',
  },
  guitar: {
    id: 'guitar', name: 'Classical Guitar', tagline: 'Plucked strings', category: 'Strings',
    description: 'A sampled nylon-string classical guitar.',
  },
  marimba: {
    id: 'marimba', name: 'Marimba', tagline: 'Warm percussion', category: 'Percussion',
    description: 'A sampled wooden-bar percussion instrument.',
  },
};

export const PRESET_LIST: PianoPresetConfig[] = Object.values(PIANO_PRESETS);
