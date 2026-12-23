import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import type { SliderHost } from './slider-host.js';

export const LINKED_SLIDER_GROUPS = new WeakMap<Node, Map<string, Set<SliderHost>>>();

export const catalog = new Messages();

export const BUILTIN_ICON_PATHS: Readonly<Record<string, string>> = {
  'volume-mute':
    'M3 9v6h4l5 4V5L7 9H3zm13.5 3 2.5-2.5 1.4 1.4L17.9 13.4l2.5 2.5-1.4 1.4-2.5-2.5-2.5 2.5-1.4-1.4 2.5-2.5-2.5-2.5 1.4-1.4 2.5 2.5z',
  'volume-low':
    'M3 9v6h4l5 4V5L7 9H3zm13.5 3a3.5 3.5 0 0 0-2-3.16v6.32A3.5 3.5 0 0 0 16.5 12z',
  'volume-high':
    'M3 9v6h4l5 4V5L7 9H3zm13.5 3a3.5 3.5 0 0 0-2-3.16v6.32A3.5 3.5 0 0 0 16.5 12zm2.5 0c0 2.77-1.5 5.19-3.75 6.48v-1.78A5.75 5.75 0 0 0 17.5 12a5.75 5.75 0 0 0-2.25-4.7V5.52C17.5 6.81 19 9.23 19 12z',
  'brightness-low':
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41',
  'brightness-high':
    'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3m0 14v3M4.22 4.22l2.12 2.12m11.32 11.32 2.12 2.12M2 12h3m14 0h3M4.22 19.78l2.12-2.12m11.32-11.32 2.12-2.12',
  cold: 'M12 2v20M4.93 6.93l14.14 10.14M19.07 6.93 4.93 17.07',
  hot: 'M12 2c2.5 3 5 6.2 5 10a5 5 0 0 1-10 0c0-2.2 1.1-4.3 2.5-6.2.2 1.7 1.2 2.8 2.5 3.2-.6-2.5-.4-4.7 0-7z',
  slow: 'M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  fast: 'M13 2 3 14h7l-1 8 10-12h-7l1-8z',
  'zoom-out': 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5.2 12.2L21 21M8 11h6',
  'zoom-in': 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5.2 12.2L21 21M8 11h6M11 8v6',
};

export const STROKE_ICONS = new Set([
  'brightness-low',
  'brightness-high',
  'cold',
  'slow',
  'zoom-out',
  'zoom-in',
]);

export type ValueKind = 'number' | 'date-object' | 'date-iso' | 'time-string' | 'stop';

/** Formats a number of seconds as an HH:MM:SS time string. */
export function formatTimeString(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return s > 0 ? `${hh}:${mm}:${String(s).padStart(2, '0')}` : `${hh}:${mm}`;
}
