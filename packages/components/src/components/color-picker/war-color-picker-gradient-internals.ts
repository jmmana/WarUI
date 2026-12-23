import type { WarColorPickerGradientType } from './gradient.js';
import { serializeColor } from './color.js';

export type Full = Required<{ h: number; s: number; v: number; a: number }>;

export const TYPES: WarColorPickerGradientType[] = ['linear', 'radial', 'conic'];

export const KEYWORDS = [
  'to top',
  'to top right',
  'to right',
  'to bottom right',
  'to bottom',
  'to bottom left',
  'to left',
  'to top left',
];

export const WHITE: Full = { h: 0, s: 0, v: 100, a: 1 };

export const hex = (c: Full) => serializeColor(c, 'hex');

export const TARGET = {
  wcag2: { AA: 4.5, AAA: 7, large: 3 },
  apca: { AA: 75, AAA: 90, large: 60 },
} as const;
