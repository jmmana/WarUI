import { WarIconButton } from './war-icon-button.js';
import { type IconButtonModel, readIconButtonModel } from './icon-button-binding.js';

/** A09-F10: a complete, stable snapshot of a button for end-to-end tests. */
export interface IconButtonSnapshot extends IconButtonModel {
  parts: string[];
  description: string;
}

export function snapshotIconButton(el: WarIconButton): IconButtonSnapshot {
  const parts = [
    ...(el.shadowRoot?.querySelectorAll<HTMLElement>('[part]') ?? []),
  ].map((p) => p.getAttribute('part') ?? '');
  return { ...readIconButtonModel(el), parts, description: el.describe() };
}

/** A09-F10: adds or removes the test id hook (absent in production by default). */
export function setIconButtonTestHook(
  el: HTMLElement,
  id: string | null,
): void {
  if (id === null) el.removeAttribute('data-testid');
  else el.setAttribute('data-testid', id);
}

/** A09-F11: a clock a test controls; the same input always gives the same output. */
export interface IconButtonClock {
  now(): number;
  advance(ms: number): void;
  setTimeout(fn: () => void, ms: number): number;
  clear(id: number): void;
}

export function createIconButtonClock(start = 0): IconButtonClock {
  let time = start;
  let next = 1;
  const timers = new Map<number, { at: number; fn: () => void }>();
  return {
    now: () => time,
    setTimeout(fn, ms) {
      const id = next++;
      timers.set(id, { at: time + ms, fn });
      return id;
    },
    clear: (id) => void timers.delete(id),
    advance(ms) {
      const end = time + ms;
      for (;;) {
        const due = [...timers.entries()]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        time = due[1].at;
        due[1].fn();
      }
      time = end;
    },
  };
}

/** A09-F12: local-only diagnostics; disabled unless turned on. */
export interface IconButtonDiagnostics {
  enabled: boolean;
  time<T>(name: string, fn: () => T): T;
  readonly entries: readonly { name: string; ms: number }[];
  clear(): void;
}

export function createIconButtonDiagnostics(
  enabled = false,
): IconButtonDiagnostics {
  const entries: { name: string; ms: number }[] = [];
  return {
    enabled,
    time(name, fn) {
      if (!this.enabled) return fn();
      const t0 = performance.now();
      try {
        return fn();
      } finally {
        entries.push({ name, ms: performance.now() - t0 });
        if (entries.length > 200) entries.shift();
      }
    },
    get entries() {
      return entries;
    },
    clear: () => void (entries.length = 0),
  };
}

/** A09-F12: the reference states a visual test compares. */
export const ICON_BUTTON_REFERENCE_STATES: readonly Partial<IconButtonModel>[] =
  [{}, { toggle: true, active: true }, { disabled: true }, { loading: true }];
