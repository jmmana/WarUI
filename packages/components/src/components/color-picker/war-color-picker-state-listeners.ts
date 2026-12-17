import type { SwatchesHost } from './features.js';
import { type State, rec, cfg, isBlank, current, textValue, hex } from './war-color-picker-state-internals.js';
import { snapshot, detail, flags, clear } from './war-color-picker-state-actions.js';

/** Seeds the controlled, default and empty flags on the first update. */
export function initState(host: SwatchesHost, s: State): void {
  s.inited = true;
  const dv = (host as unknown as { defaultValue: unknown }).defaultValue;
  const own = rec(host).value;
  const def = dv as { h?: number; s?: number; v?: number } | undefined;
  s.hasDefault =
    !!dv &&
    !(
      typeof dv === 'object' &&
      def?.h === 215 &&
      def?.s === 76 &&
      def?.v === 96
    );
  s.initialDefault = dv;
  s.controlled = own !== undefined;
  if (own !== undefined && s.hasDefault && cfg(host, 'devWarnings', true))
    console.warn(
      'WarColorPicker: both value and defaultValue were provided; value wins.',
    );
  s.empty =
    isBlank(own) || (own === undefined && rec(host).emptyStart === true);
  s.committed = s.empty ? null : current(host);
  s.baseline = textValue(host);
  if (rec(host).defaultValue !== undefined && isBlank(rec(host).defaultValue))
    s.empty = true;
}


/** Wires the value change and input listeners that apply the change timing. */
export function wireValueListeners(host: SwatchesHost, s: State): void {
  host.addEventListener(
    'valueChange',
    (event) => {
      const d = (event as CustomEvent<Record<string, unknown>>).detail;
      if (d.reason !== undefined) return;
      const timing = rec(host).changeTiming;
      if (
        timing === 'close' &&
        (host as unknown as { isOpen: boolean }).isOpen
      ) {
        event.stopImmediatePropagation();
        s.pendingClose = true;
        return;
      }
      if (timing === 'live' && hex(current(host)) === s.lastEmit) {
        event.stopImmediatePropagation();
        return;
      }
      const before = snapshot(host);
      const previous = before.value;
      if (timing === 'live') s.lastEmit = hex(current(host));
      s.empty = false;
      s.committed = current(host);
      Object.assign(d, detail(host, s.reason ?? 'user', previous), {
        nativeEvent: undefined,
      });
      flags(host, before);
      host.requestUpdate();
    },
    { capture: true },
  );
  host.addEventListener('valueInput', () => {
    if (rec(host).changeTiming !== 'live') return;
    cancelAnimationFrame(s.frame ?? 0);
    s.frame = requestAnimationFrame(() => {
      const next = hex(current(host));
      if (next === s.lastEmit) return;
      const before = snapshot(host);
      s.lastEmit = next;
      s.empty = false;
      s.committed = current(host);
      host.event(
        'valueChange',
        detail(host, 'live', before.value, { committed: false }),
      );
      flags(host, before);
    });
  });
}


/** Commits a change held back until the overlay closes. */
function wireCloseCommit(host: SwatchesHost, s: State): void {
  host.addEventListener('openChange', (event) => {
    const open = (event as CustomEvent<{ open: boolean }>).detail.open;
    if (open) {
      s.openBase = textValue(host);
      return;
    }
    if (!s.pendingClose) return;
    s.pendingClose = false;
    const before = snapshot(host);
    const next = hex(current(host));
    if (next === s.openBase) return;
    s.empty = false;
    s.committed = current(host);
    host.event('valueChange', detail(host, 'user', s.openBase ?? null));
    flags(host, before);
  });
}


/** Wires input-source tracking, close, focus-out, clear key and form internals. */
export function wireInteractionListeners(host: SwatchesHost, s: State): void {
  const track = (name: string | undefined) => () => {
    rec(host).inputSource = name;
  };
  host.addEventListener('pointerdown', track('pointer'), { capture: true });
  host.addEventListener('keydown', track('keyboard'), { capture: true });
  for (const n of ['pointerup', 'pointercancel', 'keyup'])
    host.addEventListener(n, track(undefined));
  wireCloseCommit(host, s);
  host.addEventListener('focusout', (event) => {
    const next = event.relatedTarget as Node | null;
    if (next && (host.contains(next) || host.shadowRoot?.contains(next)))
      return;
    if (s.touched) return;
    const before = snapshot(host);
    s.touched = true;
    if (cfg(host, 'required', false) && s.empty) s.show = true;
    flags(host, before);
    host.requestUpdate();
  });
  host.addEventListener('keydown', (event) => {
    const e = event;
    const t = e.composedPath()[0] as HTMLElement | undefined;
    if (
      cfg(host, 'clearable', false) &&
      (e.key === 'Delete' || e.key === 'Backspace') &&
      t?.classList.contains('swatch')
    ) {
      e.preventDefault();
      clear(host);
    }
  });
  if (typeof host.attachInternals === 'function') {
    try {
      s.internals = host.attachInternals();
    } catch {
      s.internals = undefined;
    }
  }
}
