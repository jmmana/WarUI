import type { SwatchesHost } from './features.js';
import { cloneGradient, type WarColorPickerGradient, sortStops, toGradientCSS } from './gradient.js';
import { cfg, type GState, type Snapshot, S, emitChange, live, selStop, output } from './gradient-state-internals.js';
import { snap } from './gradient-state-stops.js';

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

export const edit = (host: SwatchesHost) => cloneGradient(S(host).g);
