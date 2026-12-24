import { features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import type { WarColorPickerColor } from './color.js';
import { type Host, rec, drags, priv, lastType } from './war-color-picker-pointer-internals.js';
import { geo, tally, lastReads } from './war-color-picker-pointer-drag.js';
import {
  applyDocumentListeners,
  applyGestureListeners,
} from './war-color-picker-pointer-listeners.js';
import './war-color-picker-pointer-input.js';

const BASE =
  '.area{touch-action:var(--war-cp-touch-action,none)}.slider{touch-action:var(--war-cp-track-touch-action,none)}' +
  '.thumb{-webkit-touch-callout:none;user-select:none}:host([data-dragging]){user-select:none}' +
  ':host([data-rtl-mirror]) .slider{transform:scaleX(-1)}';

function rtl(h: Host): boolean {
  const r = rec(h);
  const dir =
    h.dir ||
    (h.ownerDocument.defaultView?.getComputedStyle(h).direction ?? 'ltr');
  return dir === 'rtl' && r.mirrorTracksInRtl !== false;
}

/** Adds the pointer styles and the gesture listeners the element lacks. */
function applyListeners(h: Host): void {
  const root = h.shadowRoot;
  if (!root || !h.isConnected) return;
  const r = rec(h);
  let style = root.querySelector('style[data-pointer]');
  if (!style) {
    style = h.ownerDocument.createElement('style');
    style.setAttribute('data-pointer', '');
    style.textContent = BASE;
    root.append(style);
  }
  const set = (n: string, v: unknown) =>
    typeof v === 'string'
      ? h.style.setProperty(n, v)
      : h.style.removeProperty(n);
  set('--war-cp-touch-action', r.touchAction);
  set('--war-cp-track-touch-action', r.trackTouchAction);
  const mirror = rtl(h);
  if (mirror !== h.hasAttribute('data-rtl-mirror'))
    h.toggleAttribute('data-rtl-mirror', mirror);
  applyGestureListeners(h);
  applyDocumentListeners(h);
}

features.after.push((h) => applyListeners(h));


for (const name of [
  'pointerTypes',
  'pointerArbitration',
  'trackClickBehavior',
  'areaClickBehavior',
  'preserveGrabOffset',
  'fineAdjustModifier',
  'fineAdjustFactor',
  'coarseAdjustModifier',
  'coarseAdjustFactor',
  'capturePointer',
  'touchAction',
  'trackTouchAction',
  'wheelAdjust',
  'wheelStep',
  'wheelRequiresFocus',
  'wheelAxis',
  'revertOnCancel',
  'updateScheduling',
  'usePointerCoalescing',
  'geometryCache',
  'onDragStart',
  'onDragMove',
  'onDragEnd',
  'onDragCancel',
  'onValueCommit',
  'transformAware',
  'mirrorTracksInRtl',
])
  WarColorPicker.createProperty(name, { attribute: false });


Object.defineProperty(WarColorPicker.prototype, 'lastPointerType', {
  get(this: Host) {
    return lastType.get(this);
  },
});

Object.defineProperty(WarColorPicker.prototype, 'isDragging', {
  get(this: Host) {
    return drags.has(this);
  },
});

Object.defineProperties(WarColorPicker.prototype, {
  pointerStats: {
    get(this: Host) {
      return { ...tally(this) };
    },
  },
  geometryReads: {
    get(this: Host) {
      return geo.get(this)?.reads ?? lastReads.get(this) ?? 0;
    },
  },
  invalidateGeometry: {
    value(this: Host) {
      geo.get(this)?.clear();
    },
  },
});

Object.defineProperty(WarColorPicker.prototype, 'pointerReadout', {
  value(this: Host, decimals = 2) {
    const c = priv(this).color;
    const round = (v: number) => Number(v.toFixed(decimals));
    return {
      raw: { h: c.h, s: c.s, v: c.v, a: c.a },
      rounded: { h: round(c.h), s: round(c.s), v: round(c.v), a: round(c.a) },
    };
  },
});


type Modifier = 'shift' | 'alt' | 'ctrl' | 'meta' | 'none';

interface DragDetail {
  pointerType: string;
  channel: string;
  startValue: string;
  currentValue: string;
}

declare module './war-color-picker.js' {
  interface WarColorPicker {
    pointerTypes: string[] | undefined;
    pointerArbitration: 'first' | 'primary-only' | 'latest' | undefined;
    trackClickBehavior: 'jump' | 'step' | 'none' | undefined;
    areaClickBehavior: 'jump' | 'none' | undefined;
    preserveGrabOffset: boolean | undefined;
    fineAdjustModifier: Modifier | undefined;
    fineAdjustFactor: number | undefined;
    coarseAdjustModifier: Modifier | undefined;
    coarseAdjustFactor: number | undefined;
    capturePointer: boolean | undefined;
    touchAction: string | undefined;
    trackTouchAction: string | undefined;
    wheelAdjust: boolean | undefined;
    wheelStep: number | undefined;
    wheelRequiresFocus: boolean | undefined;
    wheelAxis: 'vertical' | 'horizontal' | 'both' | undefined;
    revertOnCancel: boolean | undefined;
    updateScheduling: 'raf' | 'sync' | undefined;
    usePointerCoalescing: boolean | undefined;
    geometryCache: 'auto' | 'off' | undefined;
    readonly pointerStats: { events: number; frames: number };
    readonly geometryReads: number;
    invalidateGeometry(): void;
    onDragStart: ((detail: DragDetail) => void) | undefined;
    onDragMove: ((detail: DragDetail) => void) | undefined;
    onDragEnd: ((detail: DragDetail) => void) | undefined;
    onDragCancel:
      ((detail: DragDetail & { reason: string }) => void) | undefined;
    onValueCommit:
      ((detail: DragDetail & { value: string }) => void) | undefined;
    transformAware: boolean | undefined;
    mirrorTracksInRtl: boolean | undefined;
    readonly lastPointerType: string | undefined;
    readonly isDragging: boolean;
    pointerReadout(decimals?: number): {
      raw: WarColorPickerColor;
      rounded: WarColorPickerColor;
    };
  }
}

