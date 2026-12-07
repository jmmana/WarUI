/** Framework glue for WarCountdown: attribute sync, adapters, SSR output, test helpers. */

export interface CountdownProps {
  duration?: string;
  target?: string | number | Date;
  label?: string;
  autostart?: boolean;
}

/** Sets props on any countdown element and keeps attributes in sync (plain JS usage). */
export function applyProps(el: HTMLElement, props: CountdownProps): void {
  for (const [key, value] of Object.entries(props)) {
    (el as unknown as Record<string, unknown>)[key] = value;
    if (value === undefined || value === false) el.removeAttribute(key);
    else if (typeof value === 'string' || typeof value === 'number')
      el.setAttribute(key, String(value));
    else if (value === true) el.setAttribute(key, '');
  }
}

/** Typed event names the countdown publishes; the detail types are exported with them. */
export const COUNTDOWN_EVENTS = [
  'war-start',
  'war-pause',
  'war-resume',
  'war-reset',
  'war-finish',
] as const;
export type CountdownEventName = (typeof COUNTDOWN_EVENTS)[number];

/** Subscribes to an event with a typed handler and returns the unsubscribe function. */
export function listen<D>(
  el: EventTarget,
  name: string,
  handler: (detail: D, event: CustomEvent<D>) => void,
): () => void {
  const fn = (e: Event): void =>
    handler((e as CustomEvent<D>).detail, e as CustomEvent<D>);
  el.addEventListener(name, fn);
  return () => el.removeEventListener(name, fn);
}

/** A controlled-value binding (v-model, [(ngModel)], two-way): no update loops. */
export function bindValue<T>(
  get: () => T,
  set: (value: T) => void,
  onChange: (value: T) => void,
): { push(value: T): void; pull(): void } {
  let pushing = false;
  return {
    push(value) {
      if (pushing || Object.is(value, get())) return;
      pushing = true;
      try {
        set(value);
      } finally {
        pushing = false;
      }
    },
    pull() {
      if (!pushing) onChange(get());
    },
  };
}

/** Tracks dirty state against an initial value; external updates re-baseline it. */
export function dirtyTracker<T>(initial: T): {
  readonly dirty: boolean;
  update(v: T): void;
  external(v: T): void;
} {
  let base = initial;
  let current = initial;
  return {
    get dirty() {
      return !Object.is(base, current);
    },
    update(v) {
      current = v;
    },
    external(v) {
      base = v;
      current = v;
    },
  };
}

/** Static server-rendered view: readable without scripts and identical on hydrate. */
export function staticMarkup(ms: number, label = ''): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(
    (n) => String(n).padStart(2, '0'),
  );
  const safe = label.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<war-countdown data-ssr label="${safe}"><time>${parts.join(':')}</time></war-countdown>`;
}

/** True when running with browser features (timers, DOM). */
export const isClient = (): boolean => typeof document !== 'undefined';

export interface Adapter<T> {
  to(value: T): number;
  from(ms: number): T;
}

export const msAdapter: Adapter<number> = { to: (v) => v, from: (v) => v };
export const secondsAdapter: Adapter<number> = {
  to: (v) => v * 1000,
  from: (v) => v / 1000,
};
export const dateAdapter: Adapter<Date> = {
  to: (v) => v.getTime(),
  from: (v) => new Date(v),
};
export const isoAdapter: Adapter<string> = {
  to: (v) => Date.parse(v),
  from: (v) => new Date(v).toISOString(),
};

/** Registry that supports custom adapters. */
export function adapterRegistry(): {
  register<T>(name: string, a: Adapter<T>): void;
  get(name: string): Adapter<unknown> | undefined;
  names(): string[];
} {
  const map = new Map<string, Adapter<unknown>>([
    ['ms', msAdapter],
    ['seconds', secondsAdapter],
    ['date', dateAdapter as Adapter<unknown>],
    ['iso', isoAdapter as Adapter<unknown>],
  ]);
  return {
    register: (n, a) => void map.set(n, a as Adapter<unknown>),
    get: (n) => map.get(n),
    names: () => [...map.keys()],
  };
}

/** Mounts into a container and returns a disposer that leaves no trace. */
export function mountIn(container: Element, el: HTMLElement): () => void {
  container.append(el);
  return () => {
    el.remove();
    if (!container.childElementCount)
      container.removeAttribute('data-war-mounted');
  };
}

/** Lazy-loads the component definition once. */
let loading: Promise<unknown> | undefined;
export function loadCountdown(
  loader: () => Promise<unknown> = () => import('./war-countdown.js'),
): Promise<unknown> {
  loading ??= loader();
  return loading;
}
export function resetLoader(): void {
  loading = undefined;
}

/** Framework-independent test helpers: no internal selectors needed. */
export const testing = {
  async mount(
    props: CountdownProps = {},
    tag = 'war-countdown',
  ): Promise<HTMLElement> {
    const el = document.createElement(tag);
    applyProps(el, props);
    document.body.append(el);
    await (el as HTMLElement & { updateComplete?: Promise<unknown> })
      .updateComplete;
    return el;
  },
  text(el: Element): string {
    return (
      el.shadowRoot?.querySelector('[part="value"]')?.textContent?.trim() ?? ''
    );
  },
  cleanup(): void {
    document.querySelectorAll('war-countdown').forEach((e) => e.remove());
  },
};
