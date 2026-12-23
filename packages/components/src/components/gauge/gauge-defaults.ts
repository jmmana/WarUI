import type { WarGaugePreset } from './gauge-types.js';

export const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
};

export const PRESETS: Record<WarGaugePreset, Record<string, unknown>> = {
  'modern-ring': { variant: 'full', thickness: 12, capStyle: 'round' },
  'classic-dial': {
    variant: 'arch',
    thickness: 6,
    showNeedle: true,
    majorTickInterval: 20,
    minorTicksPerInterval: 3,
    showTickLabels: true,
    tickPosition: 'inside',
  },
  'semicircle-kpi': { variant: 'semicircle', thickness: 22 },
  'segmented-led': { variant: 'arch', segments: 20, thickness: 16 },
  'linear-meter': { type: 'linear' },
};

export const EASINGS = {
  linear: (t: number) => t,
  'ease-out': (t: number) => 1 - (1 - t) ** 3,
  'ease-in-out': (t: number) =>
    t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
};
