import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import {
  WarCalendarLifecycle,
  type WarCalendarLifecycleOptions,
} from './war-calendar-lifecycle.js';

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  constructor(public callback: () => void) {
    FakeResizeObserver.instances.push(this);
  }
}

const created: WarCalendarLifecycle[] = [];
const hosts: HTMLElement[] = [];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  FakeResizeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal(
    'requestAnimationFrame',
    (callback: FrameRequestCallback) =>
      setTimeout(() => callback(0), 16) as unknown as number,
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
});

afterEach(() => {
  for (const lifecycle of created) lifecycle.destroy();
  created.length = 0;
  for (const host of hosts) host.remove();
  hosts.length = 0;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function setup(options: WarCalendarLifecycleOptions = {}, width = 700, height = 400) {
  const host = document.createElement('div');
  document.body.append(host);
  hosts.push(host);
  const rect = { width, height };
  const seen: string[] = [];
  vi.spyOn(host, 'getBoundingClientRect').mockImplementation(() => {
    const root = host.querySelector<HTMLElement>('.war-calendar');
    seen.push(root?.style.visibility ?? 'none');
    return {
      width: rect.width,
      height: rect.height,
      top: 0,
      left: 0,
      right: rect.width,
      bottom: rect.height,
      x: 0,
      y: 0,
      toJSON() {},
    } as DOMRect;
  });
  const lifecycle = new WarCalendarLifecycle(new WarCalendar(host), options);
  created.push(lifecycle);
  return { host, rect, seen, lifecycle };
}

const rootOf = (host: HTMLElement) =>
  host.querySelector('.war-calendar') as HTMLElement;
const skeletonOf = (host: HTMLElement) =>
  host.querySelector<HTMLElement>('.war-calendar__placeholder');

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

describe('CALE-A01-F19 deterministic first paint', () => {
  it('measures while hidden and shows the final layout before the first frame', () => {
    const { host, lifecycle, seen } = setup();
    lifecycle.mount();
    expect(seen).toEqual(['hidden']);
    expect(rootOf(host).style.visibility).toBe('');
    expect(rootOf(host).dataset.breakpoint).toBe('medium');
    expect(lifecycle.size).toEqual({ width: 700, height: 400, breakpoint: 'medium' });
  });

  it('fires firstpaint exactly once after the first frame', () => {
    const { lifecycle } = setup();
    const events: unknown[] = [];
    lifecycle.on('firstpaint', (detail) => events.push(detail));
    lifecycle.mount();
    expect(events).toEqual([]);
    vi.advanceTimersByTime(10);
    expect(events).toEqual([]);
    vi.advanceTimersByTime(20);
    expect(events).toEqual([
      { width: 700, height: 400, breakpoint: 'medium', strategy: 'measure-then-show' },
    ]);
    vi.advanceTimersByTime(500);
    expect(events).toHaveLength(1);
  });

  it('produces identical root DOM for two mounts with the same options and size', () => {
    const first = setup();
    const second = setup();
    first.lifecycle.mount();
    second.lifecycle.mount();
    expect(rootOf(first.host).outerHTML).toBe(rootOf(second.host).outerHTML);
  });

  it('uses the initial hints while the container measures 0', () => {
    const { host, lifecycle } = setup(
      { initialWidth: 500, initialHeight: 300 },
      0,
      0,
    );
    lifecycle.mount();
    expect(lifecycle.size).toEqual({ width: 500, height: 300, breakpoint: 'compact' });
    expect(rootOf(host).dataset.breakpoint).toBe('compact');
  });

  it('prefers initialBreakpoint over the derived one while unmeasurable', () => {
    const { host, lifecycle } = setup({ initialBreakpoint: 'wide' }, 0, 0);
    lifecycle.mount();
    expect(rootOf(host).dataset.breakpoint).toBe('wide');
  });

  it('with immediate, paints the hint first and reconciles after the first frame', () => {
    const { host, lifecycle, seen } = setup(
      { visibilityStrategy: 'immediate', initialBreakpoint: 'compact' },
      1000,
    );
    const events: { breakpoint: string | undefined }[] = [];
    lifecycle.on('firstpaint', (detail) => events.push(detail));
    lifecycle.mount();
    expect(seen).toEqual([]);
    expect(rootOf(host).dataset.breakpoint).toBe('compact');
    vi.advanceTimersByTime(16);
    expect(rootOf(host).dataset.breakpoint).toBe('compact');
    vi.advanceTimersByTime(2);
    expect(rootOf(host).dataset.breakpoint).toBe('wide');
    expect(events).toEqual([]);
    vi.advanceTimersByTime(40);
    expect(events).toHaveLength(1);
    expect(events[0]?.breakpoint).toBe('wide');
  });

  it('rejects an unknown visibilityStrategy', () => {
    const host = document.createElement('div');
    expect(
      () =>
        new WarCalendarLifecycle(new WarCalendar(host), {
          visibilityStrategy: 'later' as 'immediate',
        }),
    ).toThrow(RangeError);
  });
});

describe('CALE-A01-F20 initial placeholder skeleton', () => {
  it('covers the root box, is aria-hidden and toggles aria-busy', async () => {
    const { host, lifecycle } = setup({ placeholder: true });
    const ready = deferred();
    lifecycle.mount(ready.promise);
    const root = rootOf(host);
    const skeleton = skeletonOf(host);
    expect(skeleton).not.toBeNull();
    expect(skeleton?.getAttribute('aria-hidden')).toBe('true');
    expect(skeleton?.style.position).toBe('absolute');
    expect(skeleton?.style.top).toBe('0px');
    expect(skeleton?.style.left).toBe('0px');
    expect(skeleton?.style.right).toBe('0px');
    expect(skeleton?.style.bottom).toBe('0px');
    expect(root.style.position).toBe('relative');
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(root.style.visibility).toBe('hidden');
    expect(host.querySelector('[role="status"].war-calendar__loading')?.textContent).toBe(
      'Loading calendar',
    );
    ready.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(skeletonOf(host)).toBeNull();
    expect(host.querySelector('.war-calendar__loading')).toBeNull();
    expect(root.getAttribute('aria-busy')).toBe('false');
    expect(root.style.visibility).toBe('');
    expect(root.style.position).toBe('');
  });

  it('removes the skeleton before the first frame when render completes at once', async () => {
    const { host, lifecycle } = setup({ placeholder: true });
    lifecycle.mount(Promise.resolve());
    await vi.advanceTimersByTimeAsync(0);
    expect(skeletonOf(host)).toBeNull();
    expect(rootOf(host).getAttribute('aria-busy')).toBe('false');
  });

  it('does not flash the skeleton for renders shorter than placeholderMinDuration', async () => {
    const { host, lifecycle } = setup({ placeholder: true, placeholderMinDuration: 100 });
    const ready = deferred();
    lifecycle.mount(ready.promise);
    expect(skeletonOf(host)).toBeNull();
    expect(rootOf(host).style.visibility).toBe('hidden');
    await vi.advanceTimersByTimeAsync(50);
    ready.resolve();
    await vi.advanceTimersByTimeAsync(100);
    expect(skeletonOf(host)).toBeNull();
    expect(rootOf(host).style.visibility).toBe('');
  });

  it('shows the skeleton once placeholderMinDuration elapsed and the render is pending', async () => {
    const { host, lifecycle } = setup({ placeholder: true, placeholderMinDuration: 100 });
    const ready = deferred();
    lifecycle.mount(ready.promise);
    await vi.advanceTimersByTimeAsync(100);
    expect(skeletonOf(host)).not.toBeNull();
    expect(rootOf(host).getAttribute('aria-busy')).toBe('true');
    ready.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(skeletonOf(host)).toBeNull();
  });

  it('renders custom content clamped to the container and passes the size', () => {
    const renderer = vi.fn(() => 'Custom');
    const { host, lifecycle } = setup({ placeholder: renderer });
    lifecycle.mount(deferred().promise);
    const skeleton = skeletonOf(host);
    expect(skeleton?.textContent).toBe('Custom');
    expect(skeleton?.style.overflow).toBe('hidden');
    expect(renderer).toHaveBeenCalledWith(
      expect.objectContaining({ width: 700, height: 400, breakpoint: 'medium' }),
    );
  });

  it('falls back to the default skeleton when the renderer throws', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { host, lifecycle } = setup({
      placeholder: () => {
        throw new Error('boom');
      },
    });
    lifecycle.mount(deferred().promise);
    expect(error).toHaveBeenCalledTimes(1);
    expect(skeletonOf(host)?.querySelectorAll('.war-calendar__placeholder-cell')).toHaveLength(42);
  });

  it('destroy while the skeleton is visible leaves nothing behind', async () => {
    const { host, lifecycle } = setup({ placeholder: true });
    const ready = deferred();
    lifecycle.mount(ready.promise);
    lifecycle.destroy();
    expect(host.querySelector('.war-calendar')).toBeNull();
    ready.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(skeletonOf(host)).toBeNull();
  });

  it('does nothing when the placeholder is disabled', () => {
    const { host, lifecycle } = setup();
    lifecycle.mount(deferred().promise);
    expect(skeletonOf(host)).toBeNull();
    expect(rootOf(host).hasAttribute('aria-busy')).toBe(false);
    expect(rootOf(host).style.visibility).toBe('');
  });
});

describe('CALE-A01-F21 resize observation and manual updateSize', () => {
  it('creates no ResizeObserver when autoResize is false', () => {
    const { lifecycle } = setup({ autoResize: false });
    lifecycle.mount();
    expect(FakeResizeObserver.instances).toHaveLength(0);
  });

  it('observes the container when autoResize is on and disconnects on destroy', () => {
    const { host, lifecycle } = setup();
    lifecycle.mount();
    expect(FakeResizeObserver.instances).toHaveLength(1);
    expect(FakeResizeObserver.instances[0]?.observe).toHaveBeenCalledWith(host);
    lifecycle.destroy();
    expect(FakeResizeObserver.instances[0]?.disconnect).toHaveBeenCalled();
  });

  it('updateSize runs one pass, returns the size and emits resize with both sizes', () => {
    const { host, rect, lifecycle } = setup({ autoResize: false });
    lifecycle.mount();
    const events: unknown[] = [];
    lifecycle.on('resize', (detail) => events.push(detail));
    rect.width = 1000;
    rect.height = 500;
    const before = lifecycle.layoutPasses;
    expect(lifecycle.updateSize()).toEqual({ width: 1000, height: 500, breakpoint: 'wide' });
    expect(lifecycle.layoutPasses).toBe(before + 1);
    expect(rootOf(host).dataset.breakpoint).toBe('wide');
    expect(events).toEqual([
      {
        previousWidth: 700,
        previousHeight: 400,
        previousBreakpoint: 'medium',
        width: 1000,
        height: 500,
        breakpoint: 'wide',
      },
    ]);
  });

  it('does not emit resize when the size did not change', () => {
    const { lifecycle } = setup({ autoResize: false });
    lifecycle.mount();
    const events: unknown[] = [];
    lifecycle.on('resize', (detail) => events.push(detail));
    lifecycle.updateSize();
    expect(events).toEqual([]);
  });

  it('keeps the calendar stale without autoResize until updateSize is called', () => {
    const { rect, lifecycle } = setup({ autoResize: false });
    lifecycle.mount();
    rect.width = 300;
    vi.advanceTimersByTime(1000);
    expect(lifecycle.size?.width).toBe(700);
    lifecycle.updateSize();
    expect(lifecycle.size?.width).toBe(300);
  });

  it('delays layout until the size has been stable for resizeDebounce', () => {
    const { rect, lifecycle } = setup({ resizeDebounce: 200 });
    lifecycle.mount();
    const notify = FakeResizeObserver.instances[0]?.callback;
    const before = lifecycle.layoutPasses;
    rect.width = 650;
    notify?.();
    vi.advanceTimersByTime(100);
    rect.width = 1000;
    notify?.();
    vi.advanceTimersByTime(199);
    expect(lifecycle.size?.width).toBe(700);
    expect(lifecycle.layoutPasses).toBe(before);
    vi.advanceTimersByTime(1);
    expect(lifecycle.size).toEqual({ width: 1000, height: 400, breakpoint: 'wide' });
    expect(lifecycle.layoutPasses).toBe(before + 1);
  });

  it('never lays out synchronously inside the observer callback', () => {
    const { rect, lifecycle } = setup();
    lifecycle.mount();
    const errors = vi.fn();
    window.addEventListener('error', errors);
    const before = lifecycle.layoutPasses;
    rect.width = 1000;
    FakeResizeObserver.instances[0]?.callback();
    expect(lifecycle.layoutPasses).toBe(before);
    vi.advanceTimersByTime(20);
    expect(lifecycle.layoutPasses).toBe(before + 1);
    window.removeEventListener('error', errors);
    expect(errors).not.toHaveBeenCalled();
  });

  it('falls back to the window resize listener without ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const { rect, lifecycle } = setup();
    lifecycle.mount();
    rect.width = 1000;
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(20);
    expect(lifecycle.size?.width).toBe(1000);
    lifecycle.destroy();
    rect.width = 300;
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(20);
    expect(lifecycle.size).toBeUndefined();
  });

  it('returns the hint size and performs no pass when called before mount', () => {
    const { lifecycle } = setup({ initialWidth: 500, initialHeight: 300 });
    expect(lifecycle.updateSize()).toEqual({ width: 500, height: 300, breakpoint: 'compact' });
    expect(lifecycle.layoutPasses).toBe(0);
    expect(lifecycle.mounted).toBe(false);
  });
});