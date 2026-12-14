import {
  clamp,
  normalize,
  parseColor,
  serializeColor,
  type WarColorPickerColor,
} from './color.js';

type Full = Required<WarColorPickerColor>;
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

const lightnessOf = (c: Full) => c.v * (1 - c.s / 200);
function withLightness(c: Full, l: number): Full {
  const now = lightnessOf(c);
  const sl =
    now === 0 || now === 100
      ? 0
      : ((c.v - now) / Math.min(now, 100 - now)) * 100;
  const lc = clamp(l);
  const v = lc + (sl * Math.min(lc, 100 - lc)) / 100;
  return normalize({ h: c.h, s: v === 0 ? 0 : 200 * (1 - lc / v), v, a: c.a });
}
const RANGE: Record<HeadlessAxis, [number, number, number]> = {
  hue: [0, 360, 1],
  alpha: [0, 1, 0.01],
  lightness: [0, 100, 1],
};

/** Framework-agnostic state container behind the headless hooks. */
export function createColorPickerState(
  initial: WarColorPickerColor | string = { h: 0, s: 100, v: 100 },
  onChange?: (color: Full, hex: string) => void,
): ColorPickerState {
  let color: Full = normalize(
    typeof initial === 'string'
      ? (parseColor(initial) ?? { h: 0, s: 0, v: 0 })
      : initial,
  );
  let format: HeadlessFormat = 'hex';
  let dragging = false;
  const listeners = new Set<() => void>();
  const set = (c: WarColorPickerColor) => {
    color = normalize(c);
    onChange?.(color, serializeColor(color, 'hex'));
    listeners.forEach((l) => l());
  };
  const notify = () => listeners.forEach((l) => l());
  const get = (axis: HeadlessAxis) =>
    axis === 'hue' ? color.h : axis === 'alpha' ? color.a : lightnessOf(color);
  const setAxis = (axis: HeadlessAxis, value: number) => {
    const [min, max] = RANGE[axis];
    const n = Math.min(max, Math.max(min, value));
    if (axis === 'hue') set({ ...color, h: n });
    else if (axis === 'alpha') set({ ...color, a: n });
    else set(withLightness(color, n));
  };
  const area = (e: HeadlessPointer) => {
    const r = e.currentTarget.getBoundingClientRect();
    set({
      ...color,
      s: clamp(((e.clientX - r.left) / (r.width || 1)) * 100),
      v: clamp((1 - (e.clientY - r.top) / (r.height || 1)) * 100),
    });
  };
  const bar = (axis: HeadlessAxis, e: HeadlessPointer) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [min, max] = RANGE[axis];
    const x = clamp((e.clientX - r.left) / (r.width || 1), 1);
    setAxis(axis, min + x * (max - min));
  };
  const drag =
    (apply: (e: HeadlessPointer) => void) => (e: HeadlessPointer) => {
      dragging = true;
      if (e.pointerId !== undefined)
        e.currentTarget.setPointerCapture?.(e.pointerId);
      apply(e);
      notify();
    };
  const move =
    (apply: (e: HeadlessPointer) => void) => (e: HeadlessPointer) => {
      if (dragging) apply(e);
    };
  const up = () => {
    dragging = false;
    notify();
  };
  const step = (key: string): number | undefined =>
    key === 'ArrowRight' || key === 'ArrowUp'
      ? 1
      : key === 'ArrowLeft' || key === 'ArrowDown'
        ? -1
        : key === 'PageUp'
          ? 10
          : key === 'PageDown'
            ? -10
            : undefined;
  return {
    get state() {
      return {
        ...color,
        hex: serializeColor(color, 'hex'),
        format,
        dragging,
      };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    actions: {
      set,
      setAxis,
      setText(text) {
        const c = parseColor(text);
        if (!c) return false;
        set(c);
        return true;
      },
      setFormat(next) {
        format = next;
        notify();
      },
    },
    getAreaProps() {
      return {
        role: 'slider',
        tabIndex: 0,
        'aria-label': 'Saturation and value',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round(color.s),
        'aria-valuetext': `saturation ${Math.round(color.s)} percent, value ${Math.round(color.v)} percent`,
        onPointerDown: drag(area),
        onPointerMove: move(area),
        onPointerUp: up,
        onKeyDown(e: HeadlessKey) {
          const d = step(e.key);
          if (d === undefined) return;
          e.preventDefault();
          const k = e.shiftKey ? 10 : 1;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            set({ ...color, s: color.s + d * k });
          else set({ ...color, v: color.v + d * k });
        },
      };
    },
    getThumbProps(axis) {
      const [min, max, small] = RANGE[axis];
      const value = get(axis);
      return {
        role: 'slider',
        tabIndex: 0,
        'aria-label': axis,
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-valuenow':
          axis === 'alpha' ? Math.round(value * 100) / 100 : Math.round(value),
        onPointerDown: drag((e) => bar(axis, e)),
        onPointerMove: move((e) => bar(axis, e)),
        onPointerUp: up,
        onKeyDown(e: HeadlessKey) {
          if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            setAxis(axis, e.key === 'Home' ? min : max);
            return;
          }
          const d = step(e.key);
          if (d === undefined) return;
          e.preventDefault();
          setAxis(axis, value + d * small * (e.shiftKey ? 10 : 1));
        },
      };
    },
    getInputProps(fmt = format) {
      const text = serializeColor(color, fmt);
      return {
        value: text,
        spellCheck: false,
        'aria-invalid': 'false',
        onChange: (e: { target: { value: string } }) =>
          this.actions.setText(e.target.value),
      };
    },
    getSwatchProps(c) {
      const hex = serializeColor(normalize(c), 'hex');
      return {
        role: 'button',
        'aria-label': hex,
        'aria-pressed': String(hex === serializeColor(color, 'hex')),
        onClick: () => set(c),
      };
    },
  };
}
export const useColorPicker = createColorPickerState;
export const useColorArea = (s: ColorPickerState) => s.getAreaProps();
export const useColorSlider = (s: ColorPickerState, axis: HeadlessAxis) =>
  s.getThumbProps(axis);
export const useColorInput = (s: ColorPickerState, f?: HeadlessFormat) =>
  s.getInputProps(f);
export const useSwatchList = (
  s: ColorPickerState,
  colors: WarColorPickerColor[],
) => colors.map((c) => s.getSwatchProps(c));
