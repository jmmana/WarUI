import { type WarColorPickerColor, serializeColor, parseColor } from './color.js';
import type { Full, ColorPickerState, HeadlessAxis, HeadlessFormat } from './headless-model.js';
import { createHeadlessCore, createHeadlessPointers, buildAreaProps, buildThumbProps, buildInputProps, buildSwatchProps } from './headless-bindings.js';

/** Framework-agnostic state container behind the headless hooks. */
export function createColorPickerState(
  initial: WarColorPickerColor | string = { h: 0, s: 100, v: 100 },
  onChange?: (color: Full, hex: string) => void,
): ColorPickerState {
  const core = createHeadlessCore(initial, onChange);
  const pointers = createHeadlessPointers(core);
  const { set, setAxis, notify, listeners } = core;
  return {
    get state() {
      return {
        ...core.color,
        hex: serializeColor(core.color, 'hex'),
        format: core.format,
        dragging: core.dragging,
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
        core.format = next;
        notify();
      },
    },
    getAreaProps: () => buildAreaProps(core, pointers),
    getThumbProps: (axis) => buildThumbProps(core, pointers, axis),
    getInputProps(fmt = core.format) {
      return buildInputProps(core, fmt, (text) => this.actions.setText(text));
    },
    getSwatchProps: (c) => buildSwatchProps(core, c),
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
export type { HeadlessAxis, HeadlessFormat, HeadlessPointer, HeadlessKey, ColorPickerState } from './headless-model.js';
