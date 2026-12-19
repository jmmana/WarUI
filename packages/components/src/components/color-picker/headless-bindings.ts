import { type WarColorPickerColor, normalize, parseColor, serializeColor, clamp } from './color.js';
import { type Full, type HeadlessFormat, type HeadlessAxis, type HeadlessPointer, RANGE, withLightness, type HeadlessKey, lightnessOf } from './headless-model.js';

interface HeadlessCore {
  color: Full;
  format: HeadlessFormat;
  dragging: boolean;
  listeners: Set<() => void>;
  set: (c: WarColorPickerColor) => void;
  notify: () => void;
  setAxis: (axis: HeadlessAxis, value: number) => void;
}


interface HeadlessPointers {
  area: (e: HeadlessPointer) => void;
  bar: (axis: HeadlessAxis, e: HeadlessPointer) => void;
  drag: (apply: (e: HeadlessPointer) => void) => (e: HeadlessPointer) => void;
  move: (apply: (e: HeadlessPointer) => void) => (e: HeadlessPointer) => void;
  up: () => void;
}


/** Creates the mutable core: colour, format, drag flag, listeners and setters. */
export function createHeadlessCore(
  initial: WarColorPickerColor | string,
  onChange?: (color: Full, hex: string) => void,
): HeadlessCore {
  const core: HeadlessCore = {
    color: normalize(
      typeof initial === 'string'
        ? (parseColor(initial) ?? { h: 0, s: 0, v: 0 })
        : initial,
    ),
    format: 'hex',
    dragging: false,
    listeners: new Set<() => void>(),
    set(c) {
      core.color = normalize(c);
      onChange?.(core.color, serializeColor(core.color, 'hex'));
      core.listeners.forEach((l) => l());
    },
    notify: () => core.listeners.forEach((l) => l()),
    setAxis(axis, value) {
      const [min, max] = RANGE[axis];
      const n = Math.min(max, Math.max(min, value));
      if (axis === 'hue') core.set({ ...core.color, h: n });
      else if (axis === 'alpha') core.set({ ...core.color, a: n });
      else core.set(withLightness(core.color, n));
    },
  };
  return core;
}


/** Creates the pointer handlers that drag the area and the bars. */
export function createHeadlessPointers(core: HeadlessCore): HeadlessPointers {
  const area = (e: HeadlessPointer) => {
    const r = e.currentTarget.getBoundingClientRect();
    core.set({
      ...core.color,
      s: clamp(((e.clientX - r.left) / (r.width || 1)) * 100),
      v: clamp((1 - (e.clientY - r.top) / (r.height || 1)) * 100),
    });
  };
  const bar = (axis: HeadlessAxis, e: HeadlessPointer) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [min, max] = RANGE[axis];
    const x = clamp((e.clientX - r.left) / (r.width || 1), 1);
    core.setAxis(axis, min + x * (max - min));
  };
  const drag =
    (apply: (e: HeadlessPointer) => void) => (e: HeadlessPointer) => {
      core.dragging = true;
      if (e.pointerId !== undefined)
        e.currentTarget.setPointerCapture?.(e.pointerId);
      apply(e);
      core.notify();
    };
  const move =
    (apply: (e: HeadlessPointer) => void) => (e: HeadlessPointer) => {
      if (core.dragging) apply(e);
    };
  const up = () => {
    core.dragging = false;
    core.notify();
  };
  return { area, bar, drag, move, up };
}


/** Maps an arrow or page key to a step direction, or undefined. */
function readStepKey(key: string): number | undefined {
  return key === 'ArrowRight' || key === 'ArrowUp'
    ? 1
    : key === 'ArrowLeft' || key === 'ArrowDown'
      ? -1
      : key === 'PageUp'
        ? 10
        : key === 'PageDown'
          ? -10
          : undefined;
}


/** Builds the props of the saturation and value area. */
export function buildAreaProps(core: HeadlessCore, pointers: HeadlessPointers) {
  const { color, set } = core;
  const { area, drag, move, up } = pointers;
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
      const d = readStepKey(e.key);
      if (d === undefined) return;
      e.preventDefault();
      const k = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        set({ ...color, s: color.s + d * k });
      else set({ ...color, v: color.v + d * k });
    },
  };
}


/** Builds the props of one axis thumb (hue, alpha or lightness). */
export function buildThumbProps(
  core: HeadlessCore,
  pointers: HeadlessPointers,
  axis: HeadlessAxis,
) {
  const { color, setAxis } = core;
  const { bar, drag, move, up } = pointers;
  const [min, max, small] = RANGE[axis];
  const value =
    axis === 'hue' ? color.h : axis === 'alpha' ? color.a : lightnessOf(color);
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
      const d = readStepKey(e.key);
      if (d === undefined) return;
      e.preventDefault();
      setAxis(axis, value + d * small * (e.shiftKey ? 10 : 1));
    },
  };
}


/** Builds the props of the text input for a colour format. */
export function buildInputProps(
  core: HeadlessCore,
  fmt: HeadlessFormat,
  setText: (text: string) => boolean,
) {
  return {
    value: serializeColor(core.color, fmt),
    spellCheck: false,
    'aria-invalid': 'false',
    onChange: (e: { target: { value: string } }) => setText(e.target.value),
  };
}


/** Builds the props of a swatch button for a colour. */
export function buildSwatchProps(core: HeadlessCore, c: WarColorPickerColor) {
  const hex = serializeColor(normalize(c), 'hex');
  return {
    role: 'button',
    'aria-label': hex,
    'aria-pressed': String(hex === serializeColor(core.color, 'hex')),
    onClick: () => core.set(c),
  };
}
