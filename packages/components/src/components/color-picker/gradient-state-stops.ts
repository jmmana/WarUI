import type { SwatchesHost } from './features.js';
import { clampN, makeStop, colorAt, sortStops } from './gradient.js';
import { S, cfg, live, fullColor, selIndex } from './gradient-state-internals.js';
import { edit, apply, pushColor, endGesture } from './gradient-state-history.js';
import { pub } from './gradient-state.js';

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
