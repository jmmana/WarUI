import { type WarColorPickerColor, normalize } from './color.js';
import { type WarColorPickerGradient, defaultGradient, type WarColorPickerGradientOutput, toGradientCSS, cloneGradient } from './gradient.js';
import type { SwatchesHost } from './features.js';

type Full = Required<WarColorPickerColor>;

type Rec = Record<string, unknown>;

export interface Snapshot {
  g: WarColorPickerGradient;
  sel: number;
}

export interface Slot {
  id: string;
  label?: string;
  allowedModes?: ('solid' | 'gradient')[];
}

export interface GState {
  g: WarColorPickerGradient;
  sel: number;
  mode: 'solid' | 'gradient';
  cfg: Rec;
  past: Snapshot[];
  future: Snapshot[];
  key?: string;
  keyTime: number;
  msg: string;
  lastValue?: string;
  error?: { message: string; offset: number };
  copied: boolean;
  wired: boolean;
  syncing: boolean;
  slotVals: Record<string, string>;
  active?: string;
  hint?: string;
  refocus?: string;
  contrastMsg: string;
  timer?: number;
  drag?: {
    id: number;
    part?: 'start' | 'end';
    pastLen: number;
    start: Snapshot;
    ring: boolean;
  };
  removing?: boolean;
  slotInit?: boolean;
}

const states = new WeakMap<SwatchesHost, GState>();

export const rec = (host: SwatchesHost) => host as unknown as Rec;

export function S(host: SwatchesHost): GState {
  let s = states.get(host);
  if (!s) {
    const g = defaultGradient(host.color, tint(host.color));
    states.set(
      host,
      (s = {
        g,
        sel: g.stops[0]!.id,
        mode: 'solid',
        cfg: {},
        past: [],
        future: [],
        keyTime: 0,
        msg: '',
        copied: false,
        wired: false,
        syncing: false,
        slotVals: {},
        contrastMsg: '',
      }),
    );
  }
  return s;
}

/** A lighter tint of a colour, used as the second seed stop. */
export const tint = (c: WarColorPickerColor): Full => {
  const f = normalize(c);
  return normalize({
    ...f,
    s: f.s * 0.45,
    v: Math.min(100, f.v + (100 - f.v) * 0.55),
  });
};

export const cfg = <T>(host: SwatchesHost, name: string, fallback: T): T =>
  (S(host).cfg[name] as T | undefined) ?? fallback;

export const fullColor = (
  host: SwatchesHost,
  value: unknown,
): Full | undefined => {
  if (value === undefined || value === null) return undefined;
  const p = host.parseAny(value as string);
  return p ? normalize(p) : undefined;
};

export const selIndex = (st: GState) =>
  Math.max(
    0,
    st.g.stops.findIndex((s) => s.id === st.sel),
  );

export const selStop = (st: GState) => st.g.stops[selIndex(st)]!;


export function output(host: SwatchesHost): WarColorPickerGradientOutput {
  return {
    colorFormat: cfg(host, 'outputColorFormat', 'hex'),
    precision: cfg(host, 'outputPrecision', 2),
    minimal: cfg(host, 'outputMinimal', false),
    keywords: cfg(host, 'angleKeywords', false),
    twoPosition: cfg(host, 'allowTwoPositionStops', true),
    stopUnit: cfg(host, 'stopPositionUnit', '%'),
  };
}

export function css(
  host: SwatchesHost,
  options: WarColorPickerGradientOutput = {},
): string {
  return toGradientCSS(S(host).g, { ...output(host), ...options });
}

export const live = (host: SwatchesHost, text: string) => {
  S(host).msg = text;
  host.requestUpdate();
};

export const emitChange = (host: SwatchesHost) =>
  host.event('gradientChange', {
    gradient: cloneGradient(S(host).g),
    css: css(host),
  });
