import { afterEach, describe, expect, it } from 'vitest';
import './war-toaster.js';
import { createToaster, resetWarToast } from './toast-store.js';
import { createToasterScope } from './toast-scope.js';
import {
  consumeFlash,
  hydrateToasts,
  parseFlash,
  serializeToasts,
} from './toast-flash.js';
import { connectRouter, routerAdapters } from './toast-router.js';
import {
  createWorkerBridge,
  isWorkerToastMessage,
} from './toast-worker-bridge.js';
import {
  connectToHost,
  isCompatible,
  registerHost,
  unregisterHost,
} from './toast-host.js';
import { createFrameBridge } from './toast-frame.js';
import {
  createSvelteToaster,
  createToastSignal,
} from './toast-adapters-neutral.js';
import {
  defineAdapterHarness,
  parityReport,
  runConformance,
} from './toast-conformance.js';
import type { WarToaster } from './war-toaster.js';

let counter = 0;
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('integration modules', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.cookie = 'war_flash=; Max-Age=0; Path=/';
    unregisterHost();
    resetWarToast();
  });

  it('resolves nested scopes and inherits defaults', () => {
    const root = createToasterScope({
      id: 'root',
      config: { maxVisible: 2, bufferBeforeMount: false },
    });
    const feature = root.child('feature');
    const deep = feature.child('deep');
    deep.show('A', { target: 'root', duration: 0 });
    deep.show('B', { target: 'parent', duration: 0 });
    deep.show('C', { duration: 0 });
    expect(root.store.getAll()).toHaveLength(1);
    expect(feature.store.getAll()).toHaveLength(1);
    expect(deep.store.getAll()).toHaveLength(1);
    expect(deep.resolve('feature')).toBe(feature.store);
    deep.show('D', { duration: 0 });
    deep.show('E', { duration: 0 });
    // maxVisible: 2 is inherited from the root scope, so the third waits.
    expect(
      deep.store.getAll().filter((t) => t.state === 'queued'),
    ).toHaveLength(1);
  });

  it('round-trips flash toasts and consumes them once', () => {
    const text = serializeToasts([
      { message: 'Saved', type: 'success' },
      { message: 'x'.repeat(900), type: 'bogus' as never },
    ]);
    expect(parseFlash(text)[1]!.message).toHaveLength(500);
    expect(parseFlash(text)[1]!.type).toBeUndefined();
    expect(parseFlash('not json')).toEqual([]);
    document.body.innerHTML = `<script type="application/json" data-war-flash>${text}</script>`;
    expect(hydrateToasts({ toasterId: 'flash' })).toBe(2);
    expect(consumeFlash()).toEqual([]);
    document.cookie = `war_flash=${encodeURIComponent(serializeToasts([{ message: 'Cookie' }]))}; Path=/`;
    expect(consumeFlash({ source: 'cookie' })).toHaveLength(1);
    expect(consumeFlash({ source: 'cookie' })).toEqual([]);
    expect(
      consumeFlash({
        source: 'header',
        header: serializeToasts([{ message: 'H' }]),
      }),
    ).toHaveLength(1);
  });

  it('applies persistence policy on navigation', () => {
    const store = createToaster({ id: 'router', bufferBeforeMount: false });
    store.show('stay', { duration: 0 });
    store.show('go', { duration: 0, persist: 'none' });
    store.show('scoped', { duration: 0, routeScope: '/cart' });
    let notify: (path: string) => void = () => undefined;
    const off = connectRouter(
      { subscribe: (listener) => ((notify = listener), () => undefined) },
      { toasterId: 'router' },
    );
    notify('/home');
    const left = store
      .getAll()
      .filter((t) => t.state !== 'exiting')
      .map((t) => t.message);
    expect(left).toEqual(['stay']);
    off();
    const vue = routerAdapters.vueRouter({
      afterEach: (guard) => (guard({ path: '/x' }), () => undefined),
    });
    let seen = '';
    vue.subscribe((path) => (seen = path));
    expect(seen).toBe('/x');
  });

  it('wraps the History API', () => {
    const calls: string[] = [];
    const listeners: Record<string, () => void> = {};
    const win = {
      history: {
        pushState: () => calls.push('push'),
        replaceState: () => calls.push('replace'),
      },
      location: { pathname: '/a' },
      addEventListener: (type: string, listener: () => void) =>
        (listeners[type] = listener),
      removeEventListener: () => undefined,
    };
    const paths: string[] = [];
    const off = routerAdapters.history(win).subscribe((p) => paths.push(p));
    win.location.pathname = '/b';
    (win.history.pushState as () => void)();
    listeners['popstate']!();
    expect(paths).toEqual(['/b', '/b']);
    off();
  });

  it('turns worker messages into toasts, with an update recipe', () => {
    const handlers = new Set<(event: { data: unknown }) => void>();
    const source = {
      addEventListener: (
        _t: 'message',
        h: (event: { data: unknown }) => void,
      ) => handlers.add(h),
      removeEventListener: (
        _t: 'message',
        h: (event: { data: unknown }) => void,
      ) => handlers.delete(h),
    };
    let reloaded = false;
    const bridge = createWorkerBridge({
      source,
      toasterId: 'sw',
      onReload: () => (reloaded = true),
    });
    const send = (data: unknown) => handlers.forEach((h) => h({ data }));
    send({ type: 'war-toast', op: 'show', message: 'Synced' });
    send({ nope: true });
    send({ type: 'war-toast', op: 'swUpdate' });
    const store = createToaster({ id: 'sw' });
    expect(store.getAll().map((t) => t.message)).toEqual([
      'Synced',
      'A new version is available',
    ]);
    store.notifyAction('sw-update', 'reload');
    expect(reloaded).toBe(true);
    expect(isWorkerToastMessage({ type: 'war-toast', op: 'dismiss' })).toBe(
      false,
    );
    bridge.stop();
    expect(handlers.size).toBe(0);
  });

  it('negotiates a shared host by version', () => {
    expect(isCompatible('2.3.0', '2.1.0', 'minor')).toBe(true);
    expect(isCompatible('2.0.0', '2.1.0', 'minor')).toBe(false);
    expect(isCompatible('3.0.0', '2.1.0', 'strict')).toBe(false);
    expect(isCompatible('9.0.0', '2.1.0', 'any')).toBe(true);
    expect(registerHost({ version: '2.3.0' }, 'mf-host')).toBe(true);
    expect(registerHost({ version: '2.4.0' })).toBe(false);
    const shared = connectToHost({ version: '2.1.0', namespace: 'checkout' });
    expect(shared.local).toBe(false);
    shared.show('From checkout', { duration: 0 });
    expect(createToaster({ id: 'mf-host' }).getAll()[0]!.namespace).toBe(
      'checkout',
    );
    const local = connectToHost({ version: '3.0.0', namespace: 'search' });
    expect(local.local).toBe(true);
    expect(() =>
      connectToHost({ version: '3.0.0', namespace: 'x', fallbackLocal: false }),
    ).toThrow();
  });

  it('forwards frame toasts only from allowed origins', () => {
    const parentListeners: Array<
      (event: { data: unknown; origin: string }) => void
    > = [];
    const rejected: string[] = [];
    const parent = {
      addEventListener: (
        _t: 'message',
        h: (event: { data: unknown; origin: string }) => void,
      ) => parentListeners.push(h),
      removeEventListener: () => undefined,
      postMessage: () => undefined,
      dispatchEvent: (event: Event) => (
        rejected.push((event as CustomEvent<{ origin: string }>).detail.origin),
        true
      ),
    };
    const bridge = createFrameBridge({
      win: parent,
      allowOrigins: ['https://app.example'],
      toasterId: 'frame',
    });
    const message = { type: 'war-toast-frame', message: 'Hi' };
    parentListeners[0]!({ data: message, origin: 'https://evil.example' });
    parentListeners[0]!({ data: message, origin: 'https://app.example' });
    expect(rejected).toEqual(['https://evil.example']);
    expect(createToaster({ id: 'frame' }).getAll()).toHaveLength(1);
    const posted: unknown[] = [];
    const child: never = {
      parent: { postMessage: (m: unknown) => posted.push(m) },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    } as never;
    createFrameBridge({
      win: child,
      mode: 'forward',
      parentOrigin: 'https://app.example',
    }).show('From frame');
    expect(posted).toHaveLength(1);
    bridge.stop();
  });

  it('exposes the store as a Svelte readable and as signals', async () => {
    const svelte = createSvelteToaster('sv');
    const seen: number[] = [];
    const off = svelte.toasts.subscribe((list) => seen.push(list.length));
    svelte.show('A', { duration: 0 });
    await tick();
    let value: readonly unknown[] = [];
    const signals = createToastSignal(
      <T>(initial: T): [() => T, (v: T) => unknown] => {
        let current = initial;
        return [() => current, (v) => (current = v)];
      },
      'sol',
    );
    signals.store.show('B', { duration: 0 });
    await tick();
    value = signals.toasts();
    expect(seen.at(-1)).toBe(1);
    expect(value).toHaveLength(1);
    off();
    signals.dispose();
  });

  it('runs the conformance suite against the element and builds a parity report', async () => {
    const harness = defineAdapterHarness({
      name: 'web-component',
      mount: async () => {
        const id = `conf-${(counter += 1)}`;
        const toaster = document.createElement('war-toaster') as WarToaster;
        toaster.toasterId = id;
        document.body.append(toaster);
        const store = createToaster({ id, bufferBeforeMount: false });
        await toaster.updateComplete;
        const flush = async () => {
          await tick();
          await toaster.updateComplete;
        };
        return {
          show: (message, options) => store.show(message, options).id,
          dismiss: (toastId) => void store.remove(toastId),
          visibleTexts: () =>
            [...toaster.shadowRoot!.querySelectorAll('[part~="toast"]')].map(
              (el) => el.textContent ?? '',
            ),
          roles: () =>
            [...toaster.shadowRoot!.querySelectorAll('[part~="toast"]')].map(
              (el) => el.getAttribute('role') ?? '',
            ),
          settle: flush,
          dispose: () => toaster.remove(),
        };
      },
    });
    const run = await runConformance({
      ...harness,
      mount: async () => {
        const driver = await harness.mount();
        return {
          ...driver,
          visibleTexts: () => driver.visibleTexts(),
        };
      },
    });
    expect(run.results.filter((r) => !r.pass)).toEqual([]);
    expect(run.results.length).toBeGreaterThan(0);
    const report = parityReport([run, { ...run, adapter: 'copy' }]);
    expect(report.identical).toBe(true);
    expect(report.adapters).toEqual(['web-component', 'copy']);
  });
});
