import { type SwatchesHost, features } from './features.js';
import { setMode, addStop, removeStop, selectStop, moveStop, splitStop, makeHardEdge, setStopColor, css, fullColor, setGradient, undo, redo, setHint, S } from './gradient-state.js';
import { parseGradient, type WarColorPickerGradient, colorAt } from './gradient.js';
import { proto } from './war-color-picker-gradient-properties.js';
import { displayText, copyText, swapSlots, setActiveSlot } from './war-color-picker-gradient-slots.js';
import { contrastOf } from './war-color-picker-gradient-contrast.js';
import { hex } from './war-color-picker-gradient-internals.js';
import { render, after } from './war-color-picker-gradient-after.js';

Object.defineProperties(proto, {
  setMode: {
    value(this: SwatchesHost, m: 'solid' | 'gradient') {
      return setMode(this, m);
    },
  },
  addStop: {
    value(this: SwatchesHost, position?: number, color?: unknown) {
      return addStop(this, position, color);
    },
  },
  removeStop: {
    value(this: SwatchesHost, index?: number) {
      return removeStop(this, index);
    },
  },
  selectStop: {
    value(this: SwatchesHost, index: number) {
      selectStop(this, index);
    },
  },
  moveStop: {
    value(this: SwatchesHost, index: number, position: number) {
      return moveStop(this, index, position);
    },
  },
  splitStop: {
    value(this: SwatchesHost, index?: number) {
      return splitStop(this, index);
    },
  },
  makeHardEdge: {
    value(this: SwatchesHost, index?: number) {
      return makeHardEdge(this, index);
    },
  },
  setStopColor: {
    value(
      this: SwatchesHost,
      index: number,
      color: unknown,
      options?: { force?: boolean },
    ) {
      return setStopColor(this, index, color, options?.force);
    },
  },
  toCSS: {
    value(this: SwatchesHost, options?: { property?: boolean }) {
      return options?.property
        ? `background: ${css(this)};`
        : displayText(this);
    },
  },
  parseGradient: {
    value(this: SwatchesHost, text: string) {
      return parseGradient(text, (t) => fullColor(this, t));
    },
  },
  setGradient: {
    value(this: SwatchesHost, input: string | WarColorPickerGradient) {
      return setGradient(this, input, { history: true });
    },
  },
  copyGradient: {
    value(this: SwatchesHost) {
      return copyText(this);
    },
  },
  swapSlots: {
    value(this: SwatchesHost) {
      return swapSlots(this);
    },
  },
  setActiveSlot: {
    value(this: SwatchesHost, id: string) {
      return setActiveSlot(this, id);
    },
  },
  undo: {
    value(this: SwatchesHost) {
      return undo(this);
    },
  },
  redo: {
    value(this: SwatchesHost) {
      return redo(this);
    },
  },
  getContrast: {
    value(this: SwatchesHost) {
      return contrastOf(this);
    },
  },
  setHint: {
    value(this: SwatchesHost, index: number, position?: number) {
      setHint(this, index, position);
    },
  },
  colorAtPosition: {
    value(this: SwatchesHost, position: number) {
      return hex(colorAt(S(this).g, position));
    },
  },
});


features.gradient = { render };

features.after.push(after);
export { setActiveSlot, swapSlots } from './war-color-picker-gradient-slots.js';
export { contrastOf } from './war-color-picker-gradient-contrast.js';
