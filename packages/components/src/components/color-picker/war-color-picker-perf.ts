import { track, listen, release } from './teardown.js';
import { features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { type Host, rec, now, call, priv } from './war-color-picker-perf-internals.js';
import { flush, mode, schedule, pendingStop, emitChange, committed, panelState, mountedFlag } from './war-color-picker-perf-scheduling.js';
import { guardInput, prewarm, preload } from './war-color-picker-perf-preload.js';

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
export { resources, panels } from './war-color-picker-perf-scheduling.js';
export type { ColorSpaceModule } from './war-color-picker-perf-preload.js';
export { registerPreloader, preloads, defineColorSpace, registerColorSpace, registeredColorSpaces } from './war-color-picker-perf-preload.js';
