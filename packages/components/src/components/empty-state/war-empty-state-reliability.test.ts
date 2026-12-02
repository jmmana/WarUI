import { afterEach, expect, test, vi } from 'vitest';
import {
  defaultEmptyStateClock,
  type WarEmptyStateClock,
} from './reliability.js';
import {
  WarEmptyState,
  warEmptyStateReferenceStates,
} from './war-empty-state.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function mount(init: Partial<WarEmptyState> = {}) {
  const state = Object.assign(new WarEmptyState(), init);
  document.body.append(state);
  await state.updateComplete;
  return { state, root: state.shadowRoot! };
}

test('F01 batches synchronous changes without geometry reads and measures opt-in updates', async () => {
  const { state, root } = await mount({ title: 'Before' });
  const update = vi.spyOn(state, 'requestUpdate');
  const geometry = vi.spyOn(Element.prototype, 'getBoundingClientRect');
  expect(state.perf).toBeUndefined();
  let renders = 0;
  const original = state.shadowRoot!.querySelector('h2');
  const watcher = new MutationObserver(() => renders++);
  watcher.observe(original!, { subtree: true, characterData: true });
  state.renderBudget = 8;
  for (let i = 0; i < 100; i++) state.updateContent({ title: String(i) });
  await state.updateComplete;
  await vi.waitFor(() => expect(renders).toBe(1));
  expect(update).toHaveBeenCalled();
  expect(geometry).not.toHaveBeenCalled();
  expect(root.querySelector('h2')).toBe(original);
  expect(original?.textContent).toBe('99');
  expect(state.perf).toMatchObject({ budget: 8 });
  expect(typeof state.perf?.duration).toBe('number');
  watcher.disconnect();
});

test('F02 samples a million positions without traversing them and marks omitted guidance', async () => {
  let reads = 0;
  const suggestions = new Proxy(new Array<string>(1_000_000), {
    has: (_target, key) => /^\d+$/.test(String(key)),
    get(target, key) {
      if (!/^\d+$/.test(String(key)))
        return Reflect.get(target, key) as unknown;
      reads++;
      return String(key);
    },
  });
  const { state, root } = await mount({
    suggestions,
    maxPoints: 3,
    sampling: 'uniform',
  });
  expect(reads).toBe(3);
  expect(
    Array.from(root.querySelectorAll('li'), (li) => li.textContent?.trim()),
  ).toEqual(['0', '500000', '999999']);
  expect(root.textContent).toContain('999997 guidance entries omitted');
  state.sampling = 'window';
  await state.updateComplete;
  expect(
    Array.from(root.querySelectorAll('li'), (li) => li.textContent?.trim()),
  ).toEqual(['0', '1', '2']);
  state.suggestions = [];
  await state.updateComplete;
  expect(root.querySelector('li')).toBeNull();
});

test('F03 merges the newest paused copy, reuses nodes and respects reduced motion', async () => {
  const { state, root } = await mount({
    title: 'Before',
    description: 'Body',
    animateContent: true,
  });
  const title = root.querySelector('h2')!;
  const body = root.querySelector('[part=description]');
  const animate = vi.fn(() => ({
    cancel: vi.fn(),
    finished: Promise.resolve(),
  }));
  Object.defineProperty(title, 'animate', { value: animate });
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
  } as MediaQueryList);
  state.pause();
  state.updateContent({ title: 'Pending', description: 'Retained body' });
  state.updateContent({ title: 'Newest' });
  await state.updateComplete;
  expect(title.textContent).toBe('Before');
  state.pause(false);
  await state.updateComplete;
  expect(root.querySelector('h2')).toBe(title);
  expect(root.querySelector('[part=description]')).toBe(body);
  expect(title.textContent).toBe('Newest');
  expect(body?.textContent).toBe('Retained body');
  expect(animate).not.toHaveBeenCalled();
});

test('F04 releases timer work and matched connection listeners over two thousand mounts', async () => {
  const add = vi.spyOn(window, 'addEventListener');
  const remove = vi.spyOn(window, 'removeEventListener');
  const pending = new Set<() => void>();
  const clock: WarEmptyStateClock = {
    now: () => 0,
    schedule(callback) {
      pending.add(callback);
      return () => {
        pending.delete(callback);
      };
    },
  };
  const { state, root } = await mount({ clock, loading: true, delay: 300 });
  for (let i = 0; i < 2000; i++) {
    expect(pending.size).toBe(1);
    state.destroy();
    expect(pending.size).toBe(0);
    document.body.append(state);
  }
  state.loading = false;
  state.title = 'Reattached';
  await state.updateComplete;
  expect(root.querySelector('h2')?.textContent).toBe('Reattached');
  state.destroy();
  const listening = (calls: unknown[][]) =>
    calls.filter(([name]) => name === 'online' || name === 'offline');
  expect(listening(add.mock.calls)).toHaveLength(4002);
  expect(listening(remove.mock.calls)).toEqual(listening(add.mock.calls));
});

test('F04 restores focus to an opted-in control after a focused view is removed', async () => {
  const fallback = document.createElement('button');
  document.body.append(fallback);
  const { state, root } = await mount({
    type: 'first-use',
    restoreFocusTo: fallback,
  });
  root.querySelector('button')?.focus();
  state.destroy();
  await Promise.resolve();
  expect(document.activeElement).toBe(fallback);
});

test('F05 shares an observer and defers decorative artwork only', async () => {
  let callback: IntersectionObserverCallback;
  const observers: MockIntersectionObserver[] = [];
  class MockIntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    takeRecords = () => [];
    constructor(handle: IntersectionObserverCallback) {
      callback = handle;
      observers.push(this);
    }
  }
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  const one = await mount({
    lazyParts: true,
    title: 'One',
    illustration: 'no-data',
  });
  const two = await mount({
    lazyParts: true,
    title: 'Two',
    illustration: 'no-data',
  });
  expect(observers).toHaveLength(1);
  expect(observers[0]?.observe).toHaveBeenCalledTimes(2);
  expect(one.root.querySelector('h2')?.textContent).toBe('One');
  expect(one.root.querySelector('svg')).toBeNull();
  callback!(
    [
      {
        target: one.state,
        isIntersecting: true,
      } as unknown as IntersectionObserverEntry,
    ],
    observers[0] as unknown as IntersectionObserver,
  );
  await one.state.updateComplete;
  expect(one.root.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
    'true',
  );
  expect(two.root.querySelector('svg')).toBeNull();
  two.state.destroy();
  expect(observers[0]?.disconnect).toHaveBeenCalledOnce();
});

test('F06 announces tutorial loading, imports the view and drops results after removal', async () => {
  const media = { label: 'Tutorial', href: 'https://example.com/tutorial.mp4' };
  const { state, root } = await mount({ media });
  expect(root.querySelector('video')).toBeNull();
  root.querySelector('button')?.click();
  await state.updateComplete;
  expect(root.querySelector('.guidance [role=status]')?.textContent).toContain(
    'Loading',
  );
  await vi.waitFor(() => expect(root.querySelector('video')).not.toBeNull());

  const moved = await mount({ media });
  moved.root.querySelector('button')?.click();
  moved.state.destroy();
  document.body.append(moved.state);
  await moved.state.updateComplete;
  expect(moved.root.querySelector('video')).toBeNull();
});

test('F07 preserves last good copy, emits errors, retries and ignores stale producers', async () => {
  const { state, root } = await mount({ title: 'Previous' });
  const onError = vi.fn();
  state.addEventListener('war-error', onError);
  const producer = vi
    .fn()
    .mockRejectedValueOnce(new Error('Unavailable'))
    .mockResolvedValueOnce({ title: 'Recovered' });
  expect(await state.loadContent(producer)).toBe(false);
  await state.updateComplete;
  expect(root.querySelector('[role=alert]')?.textContent).toContain(
    'could not be updated',
  );
  expect(root.querySelector('h2')?.textContent).toBe('Previous');
  expect(onError).toHaveBeenCalledOnce();
  root.querySelector<HTMLElement>('[role=alert] + button')?.click();
  await vi.waitFor(() =>
    expect(root.querySelector('h2')?.textContent).toBe('Recovered'),
  );
  expect(root.querySelector('[role=alert]')).toBeNull();

  let resolve!: (value: { title: string }) => void;
  const pending = state.loadContent(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  await state.loadContent(() => ({ title: 'Newer' }));
  resolve({ title: 'Stale' });
  expect(await pending).toBe(false);
  expect(state.title).toBe('Newer');
});

test('F08 announces custom states and consumes host invalidation without evaluating records', async () => {
  const { state, root } = await mount({
    invalid: true,
    items: [null, NaN, -1, Number.MAX_VALUE],
    autoShow: true,
  });
  expect(root.querySelector('[role=status]')?.textContent).toContain(
    'Data could not be read',
  );
  state.state = 'partial';
  state.emptyContent = {
    partial: {
      title: 'Partial data',
      description: 'Review the available records.',
    },
  };
  await state.updateComplete;
  expect(root.querySelector('[role=status]')?.textContent).toContain(
    'Review the available records',
  );
  state.state = 'empty';
  await state.updateComplete;
  expect(root.querySelector('[role=status]')?.textContent).toContain(
    'No items',
  );
  state.loading = true;
  await state.updateComplete;
  expect(root.textContent).toContain('Loading');
});

test('F09 shares size observation, skips hidden sizes and keeps reading order', async () => {
  let callback: ResizeObserverCallback;
  const observe = vi.fn();
  const unobserve = vi.fn();
  const instance = vi.fn();
  class MockResizeObserver {
    observe = observe;
    unobserve = unobserve;
    disconnect = vi.fn();
    constructor(handle: ResizeObserverCallback) {
      instance();
      callback = handle;
    }
  }
  vi.stubGlobal('ResizeObserver', MockResizeObserver);
  const a = await mount({
    resizeMode: 'compact',
    minSize: 320,
    layout: 'horizontal',
    type: 'first-use',
  });
  await mount({ resizeMode: 'compact' });
  expect(instance).toHaveBeenCalledOnce();
  expect(observe).toHaveBeenCalledTimes(2);
  const notify = (width: number, height: number) =>
    callback!(
      [
        {
          target: a.state,
          contentRect: { width, height },
        } as unknown as ResizeObserverEntry,
      ],
      {} as ResizeObserver,
    );
  notify(200, 200);
  await a.state.updateComplete;
  const section = a.root.querySelector('section');
  expect(section?.classList.contains('compact')).toBe(true);
  const order = Array.from(section!.children);
  notify(0, 0);
  await a.state.updateComplete;
  expect(section?.classList.contains('compact')).toBe(true);
  notify(500, 200);
  await a.state.updateComplete;
  expect(section?.classList.contains('compact')).toBe(false);
  expect(Array.from(section!.children)).toEqual(order);
  a.state.destroy();
  expect(unobserve).toHaveBeenCalledWith(a.state);
});

test('F10 isolates test hooks, removes identifiers and caps opt-in event logs', async () => {
  const { state, root } = await mount({ type: 'first-use', testHooks: true });
  const other = await mount({ type: 'first-use' });
  const action = root.querySelector('button');
  for (let i = 0; i < 50; i++) action?.click();
  expect(state.getState()).toMatchObject({
    visible: true,
    state: 'empty',
    loading: false,
  });
  expect(state.eventLog).toHaveLength(32);
  expect(state.eventLog.every((name) => name === 'action')).toBe(true);
  expect(
    root.querySelector('[data-testid=war-empty-state-status]'),
  ).not.toBeNull();
  expect(other.state.getState()).toBeUndefined();
  state.testHooks = false;
  await state.updateComplete;
  expect(state.getState()).toBeUndefined();
  expect(state.eventLog).toEqual([]);
  expect(root.querySelector('[data-testid]')).toBeNull();
  expect(action?.textContent).toContain('Create item');
});

test('F11 advances a supplied clock and formats fixed-locale dates in UTC', async () => {
  let now = 0;
  const tasks = new Map<() => void, number>();
  const clock: WarEmptyStateClock = {
    now: () => now,
    schedule(callback, delay) {
      tasks.set(callback, now + delay);
      return () => {
        tasks.delete(callback);
      };
    },
  };
  const { state, root } = await mount({ clock, delay: 75, loading: true });
  expect(root.querySelector('.skeleton')).toBeNull();
  now = 75;
  for (const [run, due] of tasks)
    if (due <= now) {
      tasks.delete(run);
      run();
    }
  await state.updateComplete;
  expect(root.querySelector('.skeleton')).not.toBeNull();
  state.clock = defaultEmptyStateClock;
  state.loading = false;
  state.type = 'coming-soon';
  state.fixedLocale = 'en-GB';
  state.date = '2026-12-02T23:00:00-05:00';
  await state.updateComplete;
  const expected = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(state.date));
  expect(root.querySelector('time')?.textContent).toBe(expected);
});

test('F12 renders the reference matrix and keeps diagnostics opt-in', async () => {
  const { state, root } = await mount();
  expect(state.diagnostics()).toBeUndefined();
  const fetch = vi.spyOn(window, 'fetch');
  state.testHooks = true;
  state.renderBudget = 8;
  for (const view of warEmptyStateReferenceStates) {
    state.state = view;
    await state.updateComplete;
    expect(root.querySelector('section')).not.toBeNull();
    expect(state.diagnostics()?.state?.state).toBe(view);
  }
  expect(fetch).not.toHaveBeenCalled();
});
