import type { themes } from './palette.js';

/**
 * Surface levels, from the page background up to floating layers, and colours
 * for chart series. They live outside `themes` because components embed that
 * palette, and only the stylesheets need these.
 */
export const themeLayers = {
  light: {
    'surface-canvas': '#f8fafc',
    'surface-sunken': '#f1f5f9',
    'surface-raised': '#ffffff',
    'surface-overlay': '#ffffff',
    'series-1': '#1d4ed8',
    'series-2': '#b45309',
    'series-3': '#047857',
    'series-4': '#be185d',
    'series-5': '#6d28d9',
    'series-6': '#0e7490',
    'series-7': '#b91c1c',
    'series-8': '#4d7c0f',
  },
  dark: {
    'surface-canvas': '#0b1120',
    'surface-sunken': '#070c18',
    'surface-raised': '#1e293b',
    'surface-overlay': '#273449',
    'series-1': '#93c5fd',
    'series-2': '#fbbf24',
    'series-3': '#6ee7b7',
    'series-4': '#f9a8d4',
    'series-5': '#c4b5fd',
    'series-6': '#67e8f9',
    'series-7': '#fca5a5',
    'series-8': '#bef264',
  },
  'high-contrast': {
    'surface-canvas': '#000000',
    'surface-sunken': '#000000',
    'surface-raised': '#000000',
    'surface-overlay': '#000000',
    'series-1': '#ffff00',
    'series-2': '#00ffff',
    'series-3': '#00ff00',
    'series-4': '#ff8080',
    'series-5': '#ffffff',
    'series-6': '#ff80ff',
    'series-7': '#ffa500',
    'series-8': '#8cb4ff',
  },
} as const satisfies Record<keyof typeof themes, Record<string, string>>;
