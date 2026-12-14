import type { SwatchesHost } from './features.js';
import { normalize, type WarColorPickerColor } from './color.js';
import {
  cloneGradient,
  clampN,
  colorAt,
  defaultGradient,
  makeStop,
  mixColors,
  mod360,
  parseGradient,
  sortStops,
  toGradientCSS,
  type WarColorPickerGradient,
  type WarColorPickerGradientOutput,
  type WarColorPickerGradientStop,
  type WarColorPickerGradientType,
} from './gradient.js';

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
const emitChange = (host: SwatchesHost) =>
  host.event('gradientChange', {
    gradient: cloneGradient(S(host).g),
    css: css(host),
  });

/* history */
const limit = (host: SwatchesHost) => cfg(host, 'historyLimit', 100);
export const snapshot = (st: GState): Snapshot => ({
  g: cloneGradient(st.g),
  sel: st.sel,
});
function record(host: SwatchesHost, key?: string) {
  const st = S(host);
  const max = limit(host);
  if (max <= 0) return;
  const now = Date.now();
  if (key && st.key === key && now - st.keyTime < 600) {
    st.keyTime = now;
    return;
  }
  st.key = key;
  st.keyTime = now;
  st.past.push(snapshot(st));
  if (st.past.length > max) st.past.shift();
  st.future = [];
  host.event('historyChange', { canUndo: true, canRedo: false });
}
export const endGesture = (host: SwatchesHost) => {
  S(host).key = undefined;
};
const restore = (
  host: SwatchesHost,
  from: Snapshot[],
  to: Snapshot[],
  verb: string,
) => {
  const st = S(host);
  if (limit(host) <= 0) return false;
  const snap = from.pop();
  if (!snap) return false;
  to.push(snapshot(st));
  st.g = snap.g;
  st.sel = snap.sel;
  st.key = undefined;
  pushColor(host);
  host.event('historyChange', {
    canUndo: st.past.length > 0,
    canRedo: st.future.length > 0,
  });
  emitChange(host);
  live(host, `${verb}${st.hint ? ` ${st.hint}` : ''}`);
  return true;
};
export const undo = (host: SwatchesHost) =>
  restore(host, S(host).past, S(host).future, 'Undid');
export const redo = (host: SwatchesHost) =>
  restore(host, S(host).future, S(host).past, 'Redid');

/** Writes the selected stop colour into the picker's own colour so its controls show it. */
export function pushColor(host: SwatchesHost): void {
  const st = S(host);
  if (st.mode !== 'gradient') return;
  st.syncing = true;
  host.color = { ...selStop(st).color };
  st.syncing = false;
  host.requestUpdate();
}
/** Applies a new model: records history, honours controlled mode, emits gradientChange. */
export function apply(
  host: SwatchesHost,
  next: WarColorPickerGradient,
  label: string,
  options: { key?: string; sel?: number; silent?: boolean } = {},
): boolean {
  const st = S(host);
  sortStops(next);
  if (cfg(host, 'controlled', false)) {
    host.event('gradientChange', {
      gradient: cloneGradient(next),
      css: toGradientCSS(next, output(host)),
    });
    return false;
  }
  record(host, options.key);
  st.hint = label;
  st.g = next;
  if (options.sel !== undefined) st.sel = options.sel;
  if (!next.stops.some((s) => s.id === st.sel)) st.sel = next.stops[0]!.id;
  pushColor(host);
  if (!options.silent) emitChange(host);
  host.requestUpdate();
  return true;
}
/** Replaces the model from outside (value echo, setGradient): no history entry. */
export function replace(host: SwatchesHost, g: WarColorPickerGradient): void {
  const st = S(host);
  sortStops(g);
  st.g = g;
  if (!g.stops.some((s) => s.id === st.sel)) st.sel = g.stops[0]!.id;
  pushColor(host);
  host.requestUpdate();
}
const edit = (host: SwatchesHost) => cloneGradient(S(host).g);

/* locks */
export const lockedAt = (host: SwatchesHost, i: number) => {
  const g = S(host).g,
    s = g.stops[i]!;
  const end =
    cfg(host, 'lockEndpoints', false) && (i === 0 || i === g.stops.length - 1);
  return {
    color: Boolean(s.locked) || end,
    position: Boolean(s.lockPosition) || end,
    remove: Boolean(s.locked || s.lockPosition) || end,
  };
};
const attempt = (host: SwatchesHost, index: number, action: string) => {
  host.event('stopLockedAttempt', { index, action });
  live(host, `Stop ${index + 1} is locked`);
  S(host).hint = undefined;
};

/* stops */
const maxPos = (host: SwatchesHost) =>
  S(host).g.unit === 'px' ? Infinity : 100;
export const clampPos = (host: SwatchesHost, n: number) =>
  clampN(n, 0, maxPos(host));
export const snap = (host: SwatchesHost, n: number) => {
  const step = cfg(host, 'snapStep', 0);
  return step > 0 ? Math.round(n / step) * step : n;
};
export function addStop(
  host: SwatchesHost,
  position?: number,
  color?: unknown,
): number | undefined {
  const st = S(host);
  if (st.g.stops.length >= cfg(host, 'maxStops', 10)) {
    live(host, 'Maximum number of stops reached');
    return undefined;
  }
  const g = edit(host);
  const sel = g.stops.find((s) => s.id === st.sel)!;
  const idx = g.stops.indexOf(sel);
  const next = g.stops[idx + 1];
  const at = clampPos(
    host,
    Math.round(
      (position ??
        (sel.position +
          (next ? next.position : sel.position + (100 - sel.position))) /
          2) * 10,
    ) / 10,
  );
  const stop = makeStop(fullColor(host, color) ?? colorAt(st.g, at), at);
  g.stops.push(stop);
  if (cfg(host, 'controlled', false)) {
    sortStops(g);
    const index = g.stops.indexOf(stop);
    host.event('stopAdd', { index, stop: pub(g.stops[index]!) });
    apply(host, g, 'add stop');
    return index;
  }
  apply(host, g, 'add stop', { sel: stop.id });
  const index = S(host).g.stops.findIndex((s) => s.id === stop.id);
  host.event('stopAdd', { index, stop: pub(stop) });
  live(host, `Stop added at ${at}%`);
  return index;
}
export function removeStop(
  host: SwatchesHost,
  index = selIndex(S(host)),
): boolean {
  const st = S(host);
  const stop = st.g.stops[index];
  if (!stop) return false;
  if (st.g.stops.length <= cfg(host, 'minStops', 2)) return false;
  if (lockedAt(host, index).remove) {
    attempt(host, index, 'remove');
    return false;
  }
  const g = edit(host);
  g.stops.splice(index, 1);
  const neighbours = g.stops;
  const nearest = neighbours.reduce(
    (best, s) =>
      Math.abs(s.position - stop.position) <
      Math.abs(best.position - stop.position)
        ? s
        : best,
    neighbours[0]!,
  );
  g.hints = g.stops.slice(1).map(() => undefined);
  apply(host, g, 'remove stop', {
    sel: st.sel === stop.id ? nearest.id : st.sel,
  });
  host.event('stopRemove', { index, stop: pub(stop) });
  live(host, 'Stop removed');
  return true;
}
export function selectStop(host: SwatchesHost, index: number): void {
  const st = S(host);
  const stop = st.g.stops[index];
  if (!stop || stop.id === st.sel) return;
  st.sel = stop.id;
  pushColor(host);
  host.event('stopSelect', { index });
  host.requestUpdate();
}
/** Moves a stop; the dragged stop keeps its identity and stays selected. */
export function moveStop(
  host: SwatchesHost,
  index: number,
  position: number,
  options: { key?: string; part?: 'start' | 'end'; force?: boolean } = {},
): boolean {
  const st = S(host);
  const s = st.g.stops[index];
  if (!s || !Number.isFinite(position)) return false;
  if (lockedAt(host, index).position && !options.force) {
    attempt(host, index, 'move');
    return false;
  }
  const g = edit(host);
  const t = g.stops[index]!;
  let p = clampPos(host, snap(host, position));
  // a position-locked neighbour cannot be crossed
  const lockedBefore = g.stops
    .slice(0, index)
    .reverse()
    .find((_, k) => lockedAt(host, index - 1 - k).position);
  const lockedAfter = g.stops
    .slice(index + 1)
    .find((_, k) => lockedAt(host, index + 1 + k).position);
  if (lockedBefore) p = Math.max(p, lockedBefore.end ?? lockedBefore.position);
  if (lockedAfter) p = Math.min(p, lockedAfter.position);
  if (t.end !== undefined) {
    if (options.part === 'end') t.end = Math.max(p, t.position);
    else if (options.part === 'start') t.position = Math.min(p, t.end);
    else {
      const width = t.end - t.position;
      t.position = p;
      t.end = p + width;
    }
  } else t.position = p;
  apply(host, g, 'move stop', { key: options.key ?? `move:${t.id}` });
  const at = S(host).g.stops.findIndex((x) => x.id === t.id);
  host.event('stopMove', { index: at, position: t.position });
  return true;
}
export function setStopColor(
  host: SwatchesHost,
  index: number,
  color: unknown,
  force = false,
): boolean {
  const st = S(host);
  const stop = st.g.stops[index];
  const c = fullColor(host, color);
  if (!stop || !c) return false;
  if (lockedAt(host, index).color && !force) {
    attempt(host, index, 'color');
    return false;
  }
  const g = edit(host);
  g.stops[index]!.color = c;
  apply(host, g, 'change color', { key: `color:${stop.id}` });
  host.event('stopColorChange', { index, color: { ...c } });
  return true;
}
export function setStopPosition(
  host: SwatchesHost,
  index: number,
  raw: string,
): void {
  const n = Number.parseFloat(raw);
  if (!/^\s*[+-]?(?:\d+\.?\d*|\.\d+)\s*$/.test(raw) || !Number.isFinite(n))
    return;
  const st = S(host);
  const displayPx =
    cfg<string>(host, 'positionUnit', '%') === 'px' && st.g.unit === '%';
  const len = cfg(host, 'gradientLength', 100);
  moveStop(host, index, displayPx ? (n / len) * 100 : n, {
    key: `pos:${st.g.stops[index]?.id}`,
  });
  endGesture(host);
}

/* hard edges and two-position stops */
export function makeHardEdge(
  host: SwatchesHost,
  index = selIndex(S(host)),
): boolean {
  const g = edit(host);
  const s = g.stops[index],
    n = g.stops[index + 1];
  if (!s || !n) return false;
  if (lockedAt(host, index).position) {
    attempt(host, index, 'move');
    return false;
  }
  s.position = n.position;
  if (s.end !== undefined && s.end < s.position) s.end = s.position;
  apply(host, g, 'make hard edge');
  return true;
}
export function splitStop(
  host: SwatchesHost,
  index = selIndex(S(host)),
): boolean {
  const g = edit(host);
  const s = g.stops[index];
  if (!s || s.end !== undefined) return false;
  const next = g.stops[index + 1];
  const end = clampPos(
    host,
    next ? (s.position + next.position) / 2 : Math.min(100, s.position + 10),
  );
  if (cfg(host, 'allowTwoPositionStops', true)) s.end = end;
  else g.stops.splice(index + 1, 0, makeStop(s.color, end));
  apply(host, g, 'split stop');
  return true;
}
export function expandTwoPosition(host: SwatchesHost): void {
  const g = edit(host);
  g.stops = g.stops.flatMap((s) => {
    if (s.end === undefined) return [s];
    const { end, ...first } = s;
    return [first, makeStop(s.color, end)];
  });
  g.hints = g.stops.slice(1).map(() => undefined);
  apply(host, g, 'expand stops');
}
export function setHint(
  host: SwatchesHost,
  index: number,
  position: number | undefined,
): void {
  const g = edit(host);
  const s = g.stops[index],
    n = g.stops[index + 1];
  if (!s || !n) return;
  g.hints[index] =
    position === undefined
      ? undefined
      : clampN(position, s.end ?? s.position, n.position);
  apply(host, g, 'move hint', { key: `hint:${s.id}` });
  host.event('hintChange', { index, position: g.hints[index] });
}

/* gradient parameters */
export function setAngle(
  host: SwatchesHost,
  angle: number,
  corner?: string,
): void {
  if (!Number.isFinite(angle)) return;
  const g = edit(host);
  const v = mod360(angle);
  if (g.type === 'conic') g.fromAngle = v;
  else {
    g.angle = v;
    if (corner) g.corner = corner;
    else delete g.corner;
  }
  apply(host, g, 'change angle', { key: 'angle' });
  host.event('angleChange', { angle: v });
}
export function setCenter(host: SwatchesHost, x: number, y: number): void {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const g = edit(host);
  g.center = {
    x: clampN(Math.round(x * 10) / 10, 0, 100),
    y: clampN(Math.round(y * 10) / 10, 0, 100),
  };
  apply(host, g, 'move center', { key: 'center' });
  host.event('centerChange', { ...g.center });
}
export function setType(
  host: SwatchesHost,
  type: WarColorPickerGradientType,
): boolean {
  const st = S(host);
  const allowed = cfg<WarColorPickerGradientType[]>(
    host,
    'allowedGradientTypes',
    ['linear', 'radial', 'conic'],
  );
  const list = allowed.length
    ? allowed
    : (['linear'] as WarColorPickerGradientType[]);
  if (!list.includes(type) || type === st.g.type) return false;
  const g = edit(host);
  const previousType = g.type;
  g.type = type;
  apply(host, g, 'change type');
  st.refocus = `type-${type}`;
  host.event('gradientTypeChange', { previousType, gradientType: type });
  live(
    host,
    `${type[0]!.toUpperCase()}${type.slice(1)} gradient controls shown`,
  );
  return true;
}
export function setRepeating(host: SwatchesHost, on: boolean): void {
  const g = edit(host);
  if (g.repeating === on) return;
  g.repeating = on;
  apply(host, g, 'toggle repeating');
  host.event('repeatingChange', { repeating: on });
}
/** Rescales every stop so the last one lands on the pattern length, keeping relative spacing. */
export function setRepeatLength(
  host: SwatchesHost,
  length: number,
  unit: '%' | 'px' = cfg(host, 'repeatUnit', 'px'),
): void {
  if (!(length > 0)) return;
  const g = edit(host);
  const last = g.stops[g.stops.length - 1]!;
  const top = last.end ?? last.position;
  if (top <= 0) return;
  const k = length / top;
  g.stops.forEach((s) => {
    s.position = Math.round(s.position * k * 100) / 100;
    if (s.end !== undefined) s.end = Math.round(s.end * k * 100) / 100;
  });
  g.hints = g.hints.map((h) => (h === undefined ? h : h * k));
  g.unit = unit;
  apply(host, g, 'change repeat length');
}
export function setInterpolation(
  host: SwatchesHost,
  space?: string,
  hue?: string,
): void {
  const g = edit(host);
  if (space !== undefined) {
    if (space) g.space = space as typeof g.space;
    else delete g.space;
  }
  if (hue !== undefined) {
    if (hue) g.hue = hue as typeof g.hue;
    else delete g.hue;
  }
  apply(host, g, 'change interpolation');
}

/* mode */
export function setMode(
  host: SwatchesHost,
  mode: 'solid' | 'gradient',
): boolean {
  const st = S(host);
  const slot = activeSlot(host);
  const allowed =
    slot?.allowedModes ??
    cfg<string[] | undefined>(host, 'allowedModes', undefined);
  if (mode !== 'solid' && mode !== 'gradient') return false;
  if (allowed && !allowed.includes(mode)) {
    host.warn(`Mode "${mode}" is not in allowedModes.`);
    return false;
  }
  if (mode === st.mode) return false;
  const previousMode = st.mode;
  if (mode === 'gradient') {
    const g = defaultGradient(host.color, tint(host.color));
    const keep = st.g;
    g.type = keep.type;
    st.g = g;
    st.sel = g.stops[0]!.id;
    st.mode = 'gradient';
    st.past = [];
    st.future = [];
    pushColor(host);
  } else {
    const color = { ...selStop(st).color };
    st.mode = 'solid';
    st.syncing = true;
    host.setColor(color);
    st.syncing = false;
  }
  host.event('modeChange', { previousMode, mode });
  live(host, mode === 'gradient' ? 'Gradient mode' : 'Solid mode');
  return true;
}

/* parsing */
export function setGradient(
  host: SwatchesHost,
  input: string | WarColorPickerGradient,
  options: { history?: boolean } = {},
): boolean {
  let g: WarColorPickerGradient;
  const st = S(host);
  if (typeof input === 'string') {
    const r = parseGradient(input, (t) => fullColor(host, t));
    if (!r.ok) {
      st.error = { message: r.message, offset: r.offset };
      host.event('parseError', { message: r.message, offset: r.offset });
      live(host, `Invalid gradient: ${r.message}`);
      return false;
    }
    g = r.gradient;
  } else g = cloneGradient(input);
  st.error = undefined;
  // locked stops keep their colour and position when a new string arrives
  g.stops.forEach((s, i) => {
    const old = st.g.stops[i];
    if (old?.locked) {
      s.color = old.color;
      s.locked = true;
    }
    if (old?.lockPosition) {
      s.position = old.position;
      s.lockPosition = true;
    }
  });
  if (st.mode !== 'gradient') {
    st.mode = 'gradient';
  }
  if (options.history) apply(host, g, 'load gradient');
  else replace(host, g);
  if (!options.history)
    host.event('gradientChange', {
      gradient: cloneGradient(g),
      css: css(host),
    });
  return true;
}
export const pub = (s: WarColorPickerGradientStop) => ({
  color: { ...s.color },
  position: s.position,
  ...(s.end !== undefined ? { end: s.end } : {}),
  ...(s.locked ? { locked: true } : {}),
  ...(s.lockPosition ? { lockPosition: true } : {}),
});
export const activeSlot = (host: SwatchesHost): Slot | undefined => {
  const slots = cfg<Slot[] | undefined>(host, 'slots', undefined);
  const st = S(host);
  return slots?.find((s) => s.id === st.active) ?? slots?.[0];
};
export { mixColors };
