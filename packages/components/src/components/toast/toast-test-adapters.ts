import {
  createVirtualClock,
  type WarToastVirtualClock,
} from './toast-testing.js';
import {
  createToaster,
  getToastDebugState,
  resetWarToast,
  type WarToastDebugState,
  type WarToasterConfig,
  type WarToasterStore,
} from './toast-store.js';

interface TestHooks {
  advance(ms: number): void;
  flush(): number;
  state(): WarToastDebugState[];
  dismissAll(id?: string): number;
  show(message: string, options?: Record<string, unknown>, id?: string): string;
}

const HOOK = '__WAR_TOAST_TEST__';

/**
 * Installs the hooks the browser drivers call, and a virtual clock on the
 * toaster. Run it in the page under test (for example from the app's test build).
 */
export function installToastTestHooks(
  config: Partial<WarToasterConfig> & { id?: string } = {},
): { store: WarToasterStore; clock: WarToastVirtualClock; uninstall(): void } {
  const clock = createVirtualClock();
  const store = createToaster({
    bufferBeforeMount: false,
    testMode: { animations: 'none', reducedMotion: true },
    ...config,
    clock,
  });
  const hooks: TestHooks = {
    advance: (ms) => clock.advance(ms),
    flush: () => clock.flush(),
    state: () => getToastDebugState(),
    dismissAll: () => store.dismissAll(),
    show: (message, options) => store.show(message, options).id,
  };
  (globalThis as Record<string, unknown>)[HOOK] = hooks;
  return {
    store,
    clock,
    uninstall() {
      delete (globalThis as Record<string, unknown>)[HOOK];
      resetWarToast();
    },
  };
}

/** Calls one hook in the page under test and returns its result. */
export type ToastCall = (
  method: keyof TestHooks,
  args: unknown[],
) => Promise<unknown>;

export interface WarToastPage {
  advance(ms: number): Promise<void>;
  flush(): Promise<number>;
  toasts(): Promise<{ id: string; state: string; type: string }[]>;
  show(message: string, options?: Record<string, unknown>): Promise<string>;
  dismissAll(): Promise<number>;
  /** Resolves once the toaster holds no toast, advancing the virtual clock as it waits. */
  waitForIdle(limit?: number): Promise<void>;
}

/** Driver over any way of reaching the page; `toastPage.advance(1000)` mirrors the unit-test helpers. */
export function createToastPage(call: ToastCall): WarToastPage {
  const page: WarToastPage = {
    advance: async (ms) => void (await call('advance', [ms])),
    flush: async () => (await call('flush', [])) as number,
    toasts: async () =>
      ((await call('state', [])) as WarToastDebugState[]).flatMap(
        (s) => s.toasts,
      ),
    show: async (message, options) =>
      (await call('show', [message, options])) as string,
    dismissAll: async () => (await call('dismissAll', [])) as number,
    async waitForIdle(limit = 200) {
      for (let i = 0; i < limit; i++) {
        if ((await page.toasts()).length === 0) return;
        await page.advance(100);
      }
      throw new Error(`toasts still present after ${limit} steps`);
    },
  };
  return page;
}

/** Playwright: `playwrightToastPage(page)`; the call runs inside the page. */
export function playwrightToastPage(page: {
  evaluate<T, A>(fn: (arg: A) => T, arg: A): Promise<T>;
}): WarToastPage {
  return createToastPage((method, args) =>
    page.evaluate(
      ([name, values]: [string, unknown[]]) => {
        const hooks = (
          globalThis as unknown as Record<
            string,
            Record<string, (...a: unknown[]) => unknown>
          >
        )['__WAR_TOAST_TEST__'];
        return hooks?.[name]?.(...values);
      },
      [method, args] as [string, unknown[]],
    ),
  );
}

/** Cypress: pass a function that resolves the app window, for example `() => cy.window()`. */
export function cypressToastPage(
  getWindow: () => Promise<Window & typeof globalThis>,
): WarToastPage {
  return createToastPage(async (method, args) => {
    const win = (await getWindow()) as unknown as Record<
      string,
      TestHooks | undefined
    >;
    const hooks = win[HOOK] as unknown as
      Record<string, (...a: unknown[]) => unknown> | undefined;
    if (!hooks)
      throw new Error('installToastTestHooks() was not run in the app');
    return hooks[method]?.(...args);
  });
}

/**
 * Mounts a `<war-toaster>` in a container for React, Vue, Angular and Svelte
 * test renderers. They all render the same custom element, so one helper
 * serves every framework; the wrappers add only typing.
 */
export function mountToaster(
  container: HTMLElement,
  config: Partial<WarToasterConfig> & { id?: string } = {},
): { store: WarToasterStore; region: HTMLElement; unmount(): void } {
  const id = config.id ?? 'default';
  const store = createToaster({
    bufferBeforeMount: false,
    testMode: { animations: 'none', reducedMotion: true },
    ...config,
    id,
  });
  const region = container.ownerDocument.createElement('war-toaster');
  region.setAttribute('toaster-id', id);
  container.append(region);
  return {
    store,
    region,
    unmount() {
      region.remove();
      store.destroy();
    },
  };
}
