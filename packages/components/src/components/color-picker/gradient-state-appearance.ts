import type { SwatchesHost } from './features.js';
import { mod360, clampN, type WarColorPickerGradientType, defaultGradient } from './gradient.js';
import { edit, apply, pushColor } from './gradient-state-history.js';
import { S, cfg, live, tint, selStop } from './gradient-state-internals.js';
import { activeSlot } from './gradient-state.js';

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
