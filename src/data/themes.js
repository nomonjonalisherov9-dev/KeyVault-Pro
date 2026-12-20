export const DEFAULT_THEMES = {
  dark: {
    '--bg-main': '#070B14',
    '--bg-surface': '#0F1629',
    '--bg-elevated': '#162038',
    '--border-subtle': 'rgba(148, 163, 184, 0.16)',
    '--text-primary': '#F1F5F9',
    '--text-secondary': '#94A3B8',
    '--accent-primary': '#10B981',
    '--accent-secondary': '#38BDF8',
    '--glow-1': '#10B981',
    '--glow-2': '#0EA5E9',
  },
  light: {
    '--bg-main': '#F1F5F9',
    '--bg-surface': '#FFFFFF',
    '--bg-elevated': '#F8FAFC',
    '--border-subtle': '#CBD5E1',
    '--text-primary': '#0F172A',
    '--text-secondary': '#475569',
    '--accent-primary': '#059669',
    '--accent-secondary': '#0284C7',
    '--glow-1': '#10B981',
    '--glow-2': '#0284C7',
  },
};

export const DEFAULT_GENERATOR_CONFIG = {
  defaultMode: 'random',
  defaultLength: 16,
  maxLength: 64,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
  noDuplicates: false,
  customSymbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

export const DEFAULT_VISUAL_CONFIG = {
  backgroundAnimation: true,
  defaultCustomCursor: false,
  clipboardClearSeconds: 30,
  sliderAutoPlaySeconds: 6,
};

export const DEFAULT_STATS = {
  generated: 0,
  copied: 0,
  qrCreated: 0,
  analyzed: 0,
};
