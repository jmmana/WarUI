import { WarColorPicker } from './war-color-picker.js';
import type { SwatchesHost } from './features.js';
import { S, expandTwoPosition, replace, setMode, selIndex, selectStop, pub, fullColor, setGradient, activeSlot, rec } from './gradient-state.js';
import { type WarColorPickerGradient, cloneGradient, type WarColorPickerGradientType } from './gradient.js';
import type { Full } from './war-color-picker-gradient-internals.js';
import { setActiveSlot, storeSlot } from './war-color-picker-gradient-slots.js';

/* ---------- registration ---------- */
const CFG: [string, unknown][] = [
  ['allowedModes', undefined],
  ['allowedGradientTypes', undefined],
  ['maxStops', 10],
  ['minStops', 2],
  ['removeOnDragOut', false],
  ['snapStep', 0],
  ['positionUnit', '%'],
  ['positionPrecision', 1],
  ['angleKeywords', false],
  ['angleSnap', 0],
  ['conicTrackStyle', 'linear'],
  ['stopPositionUnit', '%'],
  ['outputColorFormat', 'hex'],
  ['outputPrecision', 2],
  ['outputMinimal', false],
  ['includeProperty', false],
  ['allowTwoPositionStops', true],
  ['showHints', false],
  ['interpolationFallback', false],
  ['lockEndpoints', false],
  ['historyLimit', 100],
  ['controlled', false],
  ['gradientLength', 100],
  ['showPreview', true],
  ['previewSize', 'medium'],
  ['slots', undefined],
  ['contrastCheck', false],
  ['contrastAlgorithm', 'wcag2'],
  ['contrastTarget', 'AA'],
  ['showOutput', true],
  ['showPaste', false],
  ['showHistory', false],
  ['showOrderList', false],
  ['showLocks', false],
  ['showHardEdge', false],
  ['showInterpolation', false],
  ['showSwap', true],
  ['showSample', true],
  ['showCenter', true],
  ['showWorstCase', true],
  ['repeatUnit', 'px'],
];

export const proto = WarColorPicker.prototype as unknown as SwatchesHost;

const define = (
  name: string,
  get: (h: SwatchesHost) => unknown,
  set?: (h: SwatchesHost, v: never) => void,
) =>
  Object.defineProperty(proto, name, {
    configurable: true,
    get(this: SwatchesHost) {
      return get(this);
    },
    set(this: SwatchesHost, v: never) {
      set?.(this, v);
      this.requestUpdate();
    },
  });

for (const [name, fallback] of CFG)
  define(
    name,
    (h) => S(h).cfg[name] ?? fallback,
    (h, v) => {
      S(h).cfg[name] = v;
      if (name === 'allowTwoPositionStops' && v === false) expandTwoPosition(h);
    },
  );

const quiet = (h: SwatchesHost, fn: (g: WarColorPickerGradient) => void) => {
  const g = cloneGradient(S(h).g);
  fn(g);
  replace(h, g);
};

define(
  'mode',
  (h) => S(h).mode,
  (h, v: 'solid' | 'gradient') => void setMode(h, v),
);

define(
  'gradientType',
  (h) => S(h).g.type,
  (h, v: WarColorPickerGradientType) =>
    quiet(h, (g) => {
      g.type = v;
    }),
);

define(
  'angle',
  (h) => S(h).g.angle,
  (h, v: number) =>
    quiet(h, (g) => {
      g.angle = ((v % 360) + 360) % 360;
    }),
);

define(
  'fromAngle',
  (h) => S(h).g.fromAngle,
  (h, v: number) =>
    quiet(h, (g) => {
      g.fromAngle = ((v % 360) + 360) % 360;
    }),
);

define(
  'radialShape',
  (h) => S(h).g.shape,
  (h, v: 'circle' | 'ellipse') =>
    quiet(h, (g) => {
      g.shape = v;
    }),
);

define(
  'radialSize',
  (h) => S(h).g.size,
  (h, v: string) =>
    quiet(h, (g) => {
      g.size = v;
    }),
);

define(
  'center',
  (h) => ({ ...S(h).g.center }),
  (h, v: { x: number; y: number }) =>
    quiet(h, (g) => {
      g.center = {
        x: Math.min(100, Math.max(0, v.x)),
        y: Math.min(100, Math.max(0, v.y)),
      };
    }),
);

define(
  'repeating',
  (h) => S(h).g.repeating,
  (h, v: boolean) =>
    quiet(h, (g) => {
      g.repeating = Boolean(v);
    }),
);

define(
  'interpolationSpace',
  (h) => S(h).g.space,
  (h, v: string | undefined) =>
    quiet(h, (g) => {
      if (v) g.space = v as 'oklch';
      else delete g.space;
    }),
);

define(
  'hueInterpolation',
  (h) => S(h).g.hue,
  (h, v: string | undefined) =>
    quiet(h, (g) => {
      if (v) g.hue = v as 'longer';
      else delete g.hue;
    }),
);

define(
  'selectedStopIndex',
  (h) => selIndex(S(h)),
  (h, v: number) => selectStop(h, v),
);

define(
  'hints',
  (h) => [...S(h).g.hints],
  (h, v: (number | undefined)[]) =>
    quiet(h, (g) => {
      g.hints = g.stops.slice(1).map((_, i) => v[i]);
    }),
);

define(
  'stops',
  (h) => S(h).g.stops.map(pub),
  (
    h,
    v: {
      color: string | Full;
      position: number;
      end?: number;
      locked?: boolean;
      lockPosition?: boolean;
    }[],
  ) => {
    const list = v
      .map((s) => ({ ...s, color: fullColor(h, s.color) }))
      .filter((s) => s.color);
    if (list.length < 2 && list.length !== v.length) return;
    quiet(h, (g) => {
      g.stops = list.map((s) => ({
        id: Math.random() * 1e9 + 1,
        color: s.color!,
        position: s.position,
        ...(s.end !== undefined ? { end: s.end } : {}),
        ...(s.locked ? { locked: true } : {}),
        ...(s.lockPosition ? { lockPosition: true } : {}),
      }));
      g.hints = g.stops.slice(1).map(() => undefined);
    });
  },
);

define(
  'gradient',
  (h) => cloneGradient(S(h).g),
  (h, v: WarColorPickerGradient | string) => void setGradient(h, v),
);

define(
  'activeSlot',
  (h) => activeSlot(h)?.id,
  (h, v: string) => {
    rec(h)._activeSlot = v;
    if (S(h).slotInit) setActiveSlot(h, v);
    else S(h).active = v;
  },
);

define('slotValues', (h) => {
  storeSlot(h);
  return { ...S(h).slotVals };
});
