import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { listen, release, track } from './teardown.js';

/**
 * Opt-in lifecycle and performance layer (area 12): debounced change emission,
 * panel mount tracking, intent prewarming, color-space modules, local
 * instrumentation and deterministic teardown.
 */
type Host = SwatchesHost & HTMLElement;
type Rec = Record<string, unknown>;
const rec = (h: object) => h as Rec;
const priv = (h: object) =>
  h as unknown as {
    currentValue: string;
    event(name: string, detail: unknown): void;
    requestUpdate(): void;
  };
const call = (h: object, name: string, detail: unknown) =>
  (rec(h)[name] as ((d: unknown) => void) | undefined)?.(detail);
const now = () => globalThis.performance?.now() ?? Date.now();

/* ---- live resource counters (used by the leak harness) ---- */
export const resources = { timers: 0 };
function timeout(h: Host, fn: () => void, ms: number): () => void {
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

/* ---- debounced change ---- */
const committed = new WeakMap<object, string>();
const pendingStop = new WeakMap<object, () => void>();
function emitChange(h: Host): void {
  const value = priv(h).currentValue;
  if (committed.get(h) === value) return;
  committed.set(h, value);
  const detail = { value };
  priv(h).event('debouncedChange', detail);
  call(h, 'onChange', detail);
}
function flush(h: Host): void {
  const stop = pendingStop.get(h);
  if (!stop) return;
  stop();
  pendingStop.delete(h);
  emitChange(h);
}
function schedule(h: Host): void {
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
const mode = (h: Host) =>
  (rec(h).changeCommitOn as string | undefined) ?? 'gesture-end';

/* ---- panel mount tracking ---- */
export const panels = { mounted: 0 };
const mountedFlag = new WeakMap<object, boolean>();
function panelState(h: Host): void {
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

/* ---- prewarm ---- */
let loader: (() => Promise<unknown>) | undefined;
let chunk: Promise<unknown> | undefined;
export function registerPreloader(
  fn: (() => Promise<unknown>) | undefined,
): void {
  loader = fn;
  chunk = undefined;
}
export const preloads = { calls: 0 };
function preload(h: Host, trigger: string): Promise<unknown> {
  if (!chunk) {
    preloads.calls++;
    chunk = loader ? loader() : Promise.resolve();
  }
  const detail = { trigger, at: now() };
  priv(h).event('prewarm', detail);
  call(h, 'onPrewarm', detail);
  return chunk;
}
const prewarmed = new WeakSet<object>();
function prewarm(h: Host): void {
  const how = rec(h).prewarm as string | undefined;
  if (!how || how === 'none' || prewarmed.has(h)) return;
  prewarmed.add(h);
  track(h, () => prewarmed.delete(h));
  const delay = Number(rec(h).prewarmDelayMs) || 0;
  const fire = () => void preload(h, how);
  if (how === 'hover' || how === 'focus') {
    const on = how === 'hover' ? 'pointerenter' : 'focusin';
    const off = how === 'hover' ? 'pointerleave' : 'focusout';
    let stop: (() => void) | undefined;
    listen(h, h, on, () => {
      stop?.();
      stop = timeout(h, fire, delay);
    });
    listen(h, h, off, () => stop?.());
  } else if (how === 'idle') {
    const win = h.ownerDocument.defaultView;
    if (win?.requestIdleCallback) {
      const id = win.requestIdleCallback(fire);
      track(h, () => win.cancelIdleCallback(id));
    } else timeout(h, fire, delay || 1);
  } else if (how === 'visible' && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        timeout(h, fire, delay);
      }
    });
    io.observe(h);
    track(h, () => io.disconnect());
  }
}

/* ---- color-space modules ---- */
export interface ColorSpaceModule {
  readonly name: string;
  readonly parse?: (text: string) => unknown;
  readonly format?: (value: unknown) => string;
}
const spaces = new Map<string, ColorSpaceModule>();
export function defineColorSpace(def: ColorSpaceModule): ColorSpaceModule {
  return Object.freeze({ ...def, name: def.name.toLowerCase() });
}
export function registerColorSpace(def: ColorSpaceModule): boolean {
  const name = def.name.toLowerCase();
  if (spaces.has(name)) return false;
  spaces.set(name, defineColorSpace(def));
  return true;
}
export const registeredColorSpaces = (): string[] => [...spaces.keys()];
function spaceOf(text: string): string | undefined {
  const t = text.trim();
  if (t.startsWith('#')) return 'hex';
  const m = /^([a-z][a-z0-9-]*)\(/i.exec(t);
  return m
    ? m[1]!.toLowerCase().replace(/^(rgba|hsla)$/, (x) => x.slice(0, 3))
    : undefined;
}
function allowedSpace(h: Host, text: string): boolean {
  const list = rec(h).colorSpaces;
  const space = spaceOf(text);
  if (!Array.isArray(list) || !space) return true;
  const names = list.map((x: unknown) =>
    (typeof x === 'string' ? x : (x as ColorSpaceModule).name).toLowerCase(),
  );
  return names.includes(space);
}
function guardInput(h: Host, e: Event): void {
  const t = e.target as HTMLInputElement | null;
  let text: string | undefined;
  if (e.type === 'paste')
    text = (e as ClipboardEvent).clipboardData?.getData('text');
  else if (
    t &&
    'value' in t &&
    (e.type === 'change' || (e as KeyboardEvent).key === 'Enter')
  )
    text = t.value;
  if (!text || allowedSpace(h, text)) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  const detail = { raw: text, space: spaceOf(text) };
  priv(h).event('unsupportedColorSpace', detail);
  call(h, 'onUnsupportedColorSpace', detail);
}

/* ---- instrumentation ---- */
const pendingInput = new WeakMap<object, { t0: number; consumer: number }>();
const instrumented = new WeakSet<object>();
function metricsOn(h: Host): boolean {
  const m = rec(h).instrumentation;
  if (m !== 'marks' && m !== 'callback') return false;
  const rate = rec(h).metricsSampleRate;
  return typeof rate !== 'number' || Math.random() < rate;
}
function wrapDispatch(h: Host): void {
  if (instrumented.has(h)) return;
  instrumented.add(h);
  const original = h.dispatchEvent.bind(h);
  h.dispatchEvent = (event: Event) => {
    if (event.type !== 'valueInput' || !metricsOn(h)) return original(event);
    const t0 = now();
    const result = original(event);
    pendingInput.set(h, { t0, consumer: now() - t0 });
    return result;
  };
  track(h, () => {
    instrumented.delete(h);
    delete (h as Partial<HTMLElement>).dispatchEvent;
  });
}
function reportPaint(h: Host): void {
  const p = pendingInput.get(h);
  if (!p) return;
  pendingInput.delete(h);
  const total = now() - p.t0;
  const detail = {
    kind: 'input-to-paint',
    inputToPaintMs: total,
    consumerMs: p.consumer,
    libraryMs: Math.max(0, total - p.consumer),
  };
  if (rec(h).instrumentation === 'marks') {
    performance.mark('war-colorpicker:input');
    performance.measure('war-colorpicker:input-to-paint', {
      start: p.t0,
      duration: total,
    });
  }
  call(h, 'onRenderMetrics', detail);
}
const mounted = new WeakSet<object>();
function reportMount(h: Host): void {
  if (mounted.has(h) || !metricsOn(h)) return;
  mounted.add(h);
  const t = (rec(h).connectedAt as number | undefined) ?? now();
  const detail = { kind: 'mount', mountMs: now() - t };
  if (rec(h).instrumentation === 'marks')
    performance.mark('war-colorpicker:mount');
  call(h, 'onRenderMetrics', detail);
}

/* ---- wiring ---- */
const wired = new WeakSet<object>();
function after(h: Host): void {
  if (!h.isConnected) return;
  if (!wired.has(h)) {
    wired.add(h);
    track(h, () => {
      flush(h);
      wired.delete(h);
    });
    listen(h, h, 'valueInput', () => {
      const m = mode(h);
      if (
        (m === 'debounce' || m === 'both') &&
        Number(rec(h).changeDebounceMs) > 0
      )
        schedule(h);
    });
    listen(h, h, 'valueChange', () => {
      const m = mode(h);
      const wait = Number(rec(h).changeDebounceMs) > 0;
      if (m === 'gesture-end' || m === 'both' || (m === 'debounce' && !wait)) {
        pendingStop.get(h)?.();
        pendingStop.delete(h);
        emitChange(h);
      }
    });
    listen(h, h, 'focusout', (e) => {
      if (!h.contains((e as FocusEvent).relatedTarget as Node | null)) flush(h);
    });
    listen(h, h, 'openChange', (e) => {
      if (!(e as CustomEvent<{ open: boolean }>).detail.open) flush(h);
    });
    const root = h.shadowRoot;
    if (root)
      for (const t of ['change', 'paste', 'keydown'])
        listen(h, root, t, (e) => guardInput(h, e), true);
    committed.set(h, priv(h).currentValue);
  }
  panelState(h);
  prewarm(h);
  wrapDispatch(h);
  reportMount(h);
  reportPaint(h);
}
features.after.push((h) => after(h));

const proto = WarColorPicker.prototype;
// eslint-disable-next-line @typescript-eslint/unbound-method
const connected = proto.connectedCallback;
proto.connectedCallback = function (this: WarColorPicker) {
  if (rec(this).instrumentation) rec(this).connectedAt = now();
  connected.call(this);
};
const destroyed = new WeakSet<object>();

for (const name of [
  'changeDebounceMs',
  'changeCommitOn',
  'onChange',
  'lazyMount',
  'keepMounted',
  'onPanelMount',
  'onPanelUnmount',
  'prewarm',
  'prewarmDelayMs',
  'onPrewarm',
  'colorSpaces',
  'onUnsupportedColorSpace',
  'instrumentation',
  'metricsSampleRate',
  'onRenderMetrics',
  'onDestroy',
])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperties(proto, {
  flushChange: {
    value(this: Host) {
      flush(this);
    },
  },
  preload: {
    value(this: Host) {
      return preload(this, 'manual');
    },
  },
  destroy: {
    value(this: Host) {
      if (destroyed.has(this)) return;
      destroyed.add(this);
      flush(this);
      const detail = { destroyed: true };
      call(this, 'onDestroy', detail);
      release(this);
      this.remove();
    },
  },
  isDestroyed: {
    get(this: Host) {
      return destroyed.has(this);
    },
  },
  panelMounted: {
    get(this: Host) {
      return mountedFlag.get(this) === true;
    },
  },
  hasPendingChange: {
    get(this: Host) {
      return pendingStop.has(this);
    },
  },
});

declare module './war-color-picker.js' {
  interface WarColorPicker {
    changeDebounceMs: number | undefined;
    changeCommitOn: 'gesture-end' | 'debounce' | 'both' | undefined;
    onChange: ((detail: { value: string }) => void) | undefined;
    lazyMount: boolean | undefined;
    keepMounted: 'never' | 'after-first-open' | 'always' | undefined;
    onPanelMount: ((detail: { mounted: boolean }) => void) | undefined;
    onPanelUnmount: ((detail: { mounted: boolean }) => void) | undefined;
    prewarm: 'none' | 'hover' | 'focus' | 'idle' | 'visible' | undefined;
    prewarmDelayMs: number | undefined;
    onPrewarm: ((detail: { trigger: string; at: number }) => void) | undefined;
    colorSpaces: (string | { name: string })[] | undefined;
    onUnsupportedColorSpace:
      | ((detail: { raw: string; space: string | undefined }) => void)
      | undefined;
    instrumentation: 'off' | 'marks' | 'callback' | undefined;
    metricsSampleRate: number | undefined;
    onRenderMetrics: ((detail: Record<string, unknown>) => void) | undefined;
    onDestroy: ((detail: { destroyed: boolean }) => void) | undefined;
    flushChange(): void;
    preload(): Promise<unknown>;
    destroy(): void;
    readonly isDestroyed: boolean;
    readonly panelMounted: boolean;
    readonly hasPendingChange: boolean;
  }
}
