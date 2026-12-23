import type { WarHeatmapPalette } from './heatmap-types.js';

export const palettes: Record<WarHeatmapPalette, string[]> = {
  primary: ['var(--war-color-surface)', 'var(--war-color-primary)'],
  heat: [
    'var(--war-color-surface)',
    'var(--war-color-warning)',
    'var(--war-color-danger)',
  ],
  success: ['var(--war-color-surface)', 'var(--war-color-success)'],
  cool: [
    'var(--war-color-surface)',
    'var(--war-color-info)',
    'var(--war-color-primary)',
  ],
};

export const mix = (a: string, b: string, t: number) =>
  `color-mix(in srgb, ${b} ${Math.round(t * 100)}%, ${a})`;

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
