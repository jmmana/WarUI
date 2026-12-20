import { type WarColorPickerColor, clamp, normalize } from './color.js';

export type Full = Required<WarColorPickerColor>;

export type HeadlessAxis = 'hue' | 'alpha' | 'lightness';

export type HeadlessFormat = 'hex' | 'rgb' | 'hsl' | 'hsv';

/** The pointer event subset the prop getters read; real DOM events satisfy it. */
export interface HeadlessPointer {
  clientX: number;
  clientY: number;
  pointerId?: number;
  currentTarget: {
    getBoundingClientRect(): {
      left: number;
      top: number;
      width: number;
      height: number;
    };
    setPointerCapture?(id: number): void;
  };
}

export interface HeadlessKey {
  key: string;
  shiftKey?: boolean;
  preventDefault(): void;
}

export interface ColorPickerState {
  readonly state: Full & {
    hex: string;
    format: HeadlessFormat;
    dragging: boolean;
  };
  subscribe(listener: () => void): () => void;
  actions: {
    set(color: WarColorPickerColor): void;
    setAxis(axis: HeadlessAxis, value: number): void;
    setText(text: string): boolean;
    setFormat(format: HeadlessFormat): void;
  };
  getAreaProps(): Record<string, unknown>;
  getThumbProps(axis: HeadlessAxis): Record<string, unknown>;
  getInputProps(format?: HeadlessFormat): Record<string, unknown>;
  getSwatchProps(color: WarColorPickerColor): Record<string, unknown>;
}


export const lightnessOf = (c: Full) => c.v * (1 - c.s / 200);

export function withLightness(c: Full, l: number): Full {
  const now = lightnessOf(c);
  const sl =
    now === 0 || now === 100
      ? 0
      : ((c.v - now) / Math.min(now, 100 - now)) * 100;
  const lc = clamp(l);
  const v = lc + (sl * Math.min(lc, 100 - lc)) / 100;
  return normalize({ h: c.h, s: v === 0 ? 0 : 200 * (1 - lc / v), v, a: c.a });
}

export const RANGE: Record<HeadlessAxis, [number, number, number]> = {
  hue: [0, 360, 1],
  alpha: [0, 1, 0.01],
  lightness: [0, 100, 1],
};
