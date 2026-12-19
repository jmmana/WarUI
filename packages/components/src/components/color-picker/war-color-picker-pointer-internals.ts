import type { SwatchesHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import { detail } from './war-color-picker-pointer-input.js';

/**
 * Opt-in pointer interaction layer (area 11): device filtering, click behaviour,
 * fine and coarse drag modifiers, grab offsets, transform and RTL mapping,
 * lifecycle events, arbitration and wheel adjustment. It wraps the core drag
 * by intercepting events in the capture phase and re-dispatching adjusted ones.
 */
export type Host = SwatchesHost & HTMLElement;

export type Rec = Record<string, unknown>;

type Full = Required<WarColorPickerColor>;

interface Priv {
  color: Full;
  gesture:
    | { panel: string; pointerId: number; target: HTMLElement; start: Full }
    | undefined;
  currentValue: string;
  disabled: boolean;
  readonly: boolean;
  sliderOrientation: string;
  formatOptions?: { valueType?: string };
  setColor(v: WarColorPickerColor): void;
  cancelGesture(): void;
  event(name: string, detail: unknown): void;
}

export const rec = (h: object) => h as Rec;

export const priv = (h: object) => h as unknown as Priv;

export const num = (v: unknown, d: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : d;

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));


export interface Drag {
  id: number;
  type: string;
  panel: string;
  lx: number;
  ly: number;
  vx: number;
  vy: number;
  start: string;
}

export const drags = new WeakMap<object, Drag>();

export const lastType = new WeakMap<object, string>();

export const wired = new WeakSet<object>();

export const wheelAcc = new WeakMap<object, number>();

export const gate = { busy: false };
