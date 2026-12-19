import { track } from './teardown.js';
import { type Host, priv, call, rec } from './war-color-picker-perf-internals.js';

/* ---- live resource counters (used by the leak harness) ---- */
export const resources = { timers: 0 };

export function timeout(h: Host, fn: () => void, ms: number): () => void {
  resources.timers++;
  let live = true;
  const id = setTimeout(() => {
    if (!live) return;
    live = false;
    resources.timers--;
    fn();
  }, ms);
  const stop = () => {
    if (!live) return;
    live = false;
    resources.timers--;
    clearTimeout(id);
  };
  track(h, stop);
  return stop;
}


export /* ---- debounced change ---- */
const committed = new WeakMap<object, string>();

export const pendingStop = new WeakMap<object, () => void>();

export function emitChange(h: Host): void {
  const value = priv(h).currentValue;
  if (committed.get(h) === value) return;
  committed.set(h, value);
  const detail = { value };
  priv(h).event('debouncedChange', detail);
  call(h, 'onChange', detail);
}

export function flush(h: Host): void {
  const stop = pendingStop.get(h);
  if (!stop) return;
  stop();
  pendingStop.delete(h);
  emitChange(h);
}

export function schedule(h: Host): void {
  pendingStop.get(h)?.();
  const ms = Number(rec(h).changeDebounceMs) || 0;
  const stop = timeout(
    h,
    () => {
      pendingStop.delete(h);
      emitChange(h);
    },
    ms,
  );
  pendingStop.set(h, stop);
}

export const mode = (h: Host) =>
  (rec(h).changeCommitOn as string | undefined) ?? 'gesture-end';


/* ---- panel mount tracking ---- */
export const panels = { mounted: 0 };

export const mountedFlag = new WeakMap<object, boolean>();

export function panelState(h: Host): void {
  const present = !!h.shadowRoot?.querySelector('.panel, .overlay');
  const was = mountedFlag.get(h) === true;
  if (present === was) return;
  mountedFlag.set(h, present);
  panels.mounted += present ? 1 : -1;
  if (present)
    track(
      h,
      () =>
        mountedFlag.get(h) && ((panels.mounted -= 1), mountedFlag.delete(h)),
    );
  const detail = { mounted: present };
  priv(h).event(present ? 'panelMount' : 'panelUnmount', detail);
  call(h, present ? 'onPanelMount' : 'onPanelUnmount', detail);
}
