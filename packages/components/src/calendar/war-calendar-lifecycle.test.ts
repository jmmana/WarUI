import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';
import { Disposer, Emitter, nextInstanceId, resetInstanceIds } from './lifecycle.js';
import { buildLayoutReport } from './layout-report.js';
import { diffOptions } from './options.js';
import { enableLayoutDebug } from './layout-debug.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let rect = { width: 700, height: 500 };

beforeEach(() => {
  rect = { width: 700, height: 500 };
  host = document.createElement('div');
  document.body.append(host);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this === host) return new DOMRect(0, 0, rect.width, rect.height);
    if (this.classList.contains('war-calendar')) return new DOMRect(0, 0, rect.width, 300);
    return new DOMRect();
  });
});

afterEach(() => {
  calendar?.destroy();
  calendar = undefined;
  host.remove();
  WarCalendar.development = false;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const make = (options: WarCalendarOptions = {}) => (calendar = new WarCalendar(host, options));
const frame = () => new Promise((resolve) => setTimeout(resolve, 30));
const root = () => host.querySelector<HTMLElement>('.war-calendar') as HTMLElement;

describe('Emitter, Disposer and ids', () => {
  it('isolates throwing handlers, supports off during dispatch and stops after close', () => {
    const errors: unknown[] = [];
    const emitter = new Emitter<{ a: number }>((e) => errors.push(e));
    const calls: string[] = [];
    const second = () => calls.push('second');
    emitter.on('a', () => {
      calls.push('first');
      emitter.off('a', second);
      throw new Error('boom');
    });
    emitter.on('a', second);
    emitter.on('a', () => calls.push('third'));
    expect(emitter.emit('a', 1).handled).toBe(2);
    expect(calls).toEqual(['first', 'third']);
    expect(errors).toHaveLength(1);
    emitter.close();
    expect(emitter.emit('a', 1).handled).toBe(0);
  });

  it('reports cancellation and supports once', () => {
    const emitter = new Emitter<{ a: number }>(() => {});
    const once = vi.fn();
    emitter.once('a', once);
    emitter.on('a', () => false);
    expect(emitter.emit('a', 1).cancelled).toBe(true);
    emitter.emit('a', 2);
    expect(once).toHaveBeenCalledTimes(1);
  });

  it('counts and disposes resources and generates unique seedable ids', () => {
    const d = new Disposer();
    const run = vi.fn();
    d.add('observer', run);
    d.add('timer', run).release();
    expect(d.count('observer')).toBe(1);
    expect(d.count('timer')).toBe(0);
    d.disposeAll();
    expect(run).toHaveBeenCalledTimes(1);
    resetInstanceIds(10);
    expect(nextInstanceId('x y')).toBe('x-y-11');
    expect(nextInstanceId('x y')).toBe('x-y-12');
  });

  it('diffs options by identity', () => {
    const fn = () => {};
    expect(diffOptions({ a: 1, f: fn, l: [1] }, { a: 2, f: fn, l: [1] })).toEqual({
      a: { previous: 1, next: 2 },
    });
  });
});

describe('CALE-A01-F16 lifecycle events', () => {
  it('fires events in the guaranteed order and none after destroy', () => {
    const log: string[] = [];
    const cal = make();
    for (const type of ['beforemount', 'mount', 'beforeupdate', 'update', 'beforedestroy', 'destroy'] as const) {
      cal.on(type, () => void log.push(type));
    }
    cal.mount();
    cal.setOptions({ fixedWeeks: true });
    cal.flush();
    cal.destroy();
    expect(log).toEqual(['beforemount', 'mount', 'beforeupdate', 'update', 'beforedestroy', 'destroy']);
    log.length = 0;
    cal.mount();
    expect(log).toEqual([]);
  });

  it('cancels an update when a beforeupdate handler returns false', () => {
    const cal = make();
    cal.mount();
    cal.on('beforeupdate', () => false);
    const updated = vi.fn();
    cal.on('update', updated);
    cal.setOptions({ fixedWeeks: true });
    cal.flush();
    expect(updated).not.toHaveBeenCalled();
    expect(cal.getOption('fixedWeeks')).toBe(false);
  });

  it('reports handler errors through the error event and queues nested updates', async () => {
    const cal = make();
    cal.mount();
    const errors: unknown[] = [];
    cal.on('error', (e) => errors.push(e.error));
    cal.on('update', () => {
      throw new Error('handler');
    });
    cal.once('update', () => cal.setOptions({ label: 'nested' }));
    cal.setOptions({ fixedWeeks: true });
    cal.flush();
    expect(errors).toHaveLength(1);
    expect(cal.getOption('label')).toBe('nested');
    await frame();
  });
});

describe('CALE-A01-F17 batching', () => {
  it('batches synchronous changes into one update and ignores no-op values', async () => {
    const cal = make();
    cal.mount();
    const updates: { changes: object }[] = [];
    cal.on('update', (e) => updates.push(e));
    cal.setOptions({ fixedWeeks: true });
    cal.setOptions({ density: 'compact' });
    cal.setOptions({ label: 'A' });
    await frame();
    expect(updates).toHaveLength(1);
    expect(Object.keys(updates[0]?.changes ?? {}).sort()).toEqual(['density', 'fixedWeeks', 'label']);
    cal.setOptions({ label: 'A' });
    await frame();
    expect(updates).toHaveLength(1);
    cal.setOptions({ label: 'B' });
    await frame();
    expect(updates).toHaveLength(2);
    expect(updates[1]?.changes).toEqual({ label: { previous: 'A', next: 'B' } });
  });

  it('batch(fn) renders once, applies valid keys and ignores calls after destroy', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const cal = make();
    cal.mount();
    const updates = vi.fn();
    cal.on('update', updates);
    cal.batch(() => {
      cal.setOptions({ fixedWeeks: true });
      cal.setOptions({ slotMinutes: 7 });
    });
    expect(updates).toHaveBeenCalledTimes(1);
    expect(cal.getOption('slotMinutes')).toBe(30);
    cal.destroy();
    cal.setOptions({ label: 'x' });
    cal.setOptions({ label: 'y' });
    expect(warn.mock.calls.filter(([m]) => /destroyed/.test(String(m)))).toHaveLength(1);
  });
});

describe('CALE-A01-F18 destroy', () => {
  it('releases every observer, listener and timer', () => {
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect = disconnect;
      },
    );
    const cal = make({ printMode: 'auto' });
    cal.mount();
    expect(cal.resources.observers).toBe(1);
    expect(cal.resources.listeners).toBeGreaterThan(0);
    cal.setOptions({ label: 'x' });
    cal.destroy();
    expect(cal.isDestroyed).toBe(true);
    expect(cal.resources).toEqual({ listeners: 0, observers: 0, timers: 0 });
    expect(disconnect).toHaveBeenCalled();
    expect(host.querySelector('.war-calendar')).toBeNull();
  });

  it('survives repeated mount and destroy cycles and restores the host', () => {
    host.setAttribute('class', 'orig');
    host.append('text');
    for (let i = 0; i < 20; i += 1) {
      const cal = new WarCalendar(host, { restoreHost: true });
      cal.mount();
      host.setAttribute('data-extra', '1');
      host.append(document.createElement('i'));
      cal.destroy();
    }
    expect(host.innerHTML).toBe('text');
    expect(host.getAttributeNames()).toEqual(['class']);
  });

  it('allows destroy inside the mount handler', () => {
    const cal = make();
    cal.on('mount', () => cal.destroy());
    cal.mount();
    expect(cal.isDestroyed).toBe(true);
  });
});

describe('CALE-A01-F19 first paint', () => {
  it('reveals the root after measuring and fires firstpaint once', async () => {
    const cal = make();
    const painted = vi.fn();
    cal.on('firstpaint', painted);
    cal.mount();
    expect(root().style.visibility).toBe('');
    await frame();
    cal.updateSize();
    await frame();
    expect(painted).toHaveBeenCalledTimes(1);
    expect(painted.mock.calls[0]?.[0]).toMatchObject({ breakpoint: 'sm' });
  });

  it('measures on the first frame with the immediate strategy', async () => {
    const cal = make({ visibilityStrategy: 'immediate' });
    cal.mount();
    expect(cal.activeBreakpoint).toBeNull();
    await frame();
    expect(cal.activeBreakpoint).toBe('sm');
  });

  it('produces identical DOM for identical options once ids are seeded', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2024, 1, 29, 12));
    const html: string[] = [];
    for (let i = 0; i < 2; i += 1) {
      resetInstanceIds(0);
      const h = document.createElement('div');
      document.body.append(h);
      vi.spyOn(h, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 700, 500));
      const cal = new WarCalendar(h, { sizing: 'fill' });
      cal.mount();
      html.push(h.innerHTML);
      cal.destroy();
      h.remove();
    }
    vi.useRealTimers();
    expect(html[0]).toBe(html[1]);
  });

  it('uses initialWidth when the host reports no size', () => {
    rect = { width: 0, height: 0 };
    const cal = make({ initialWidth: 900 });
    cal.mount();
    expect(cal.activeBreakpoint).toBe('md');
  });
});

describe('CALE-A01-F20 placeholder', () => {
  it('shows an overlay skeleton after the delay and marks aria-busy', async () => {
    let finish: () => void = () => {};
    const cal = make({
      placeholder: true,
      placeholderMinDuration: 5,
      whenReady: () => new Promise<void>((resolve) => (finish = resolve)),
    });
    cal.mount();
    expect(root().getAttribute('aria-busy')).toBe('true');
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(root().querySelector('.war-calendar__placeholder')).not.toBeNull();
    finish();
    await frame();
    expect(root().querySelector('.war-calendar__placeholder')).toBeNull();
    expect(root().getAttribute('aria-busy')).toBe('false');
  });

  it('never shows the skeleton when ready resolves before the minimum duration', async () => {
    const cal = make({ placeholder: true, placeholderMinDuration: 50, whenReady: () => Promise.resolve() });
    cal.mount();
    await frame();
    expect(root().querySelector('.war-calendar__placeholder')).toBeNull();
    expect(root().getAttribute('aria-busy')).toBe('false');
  });

  it('accepts a custom placeholder and cleans up on destroy while visible', async () => {
    const cal = make({
      placeholder: () => document.createTextNode('Loading'),
      placeholderMinDuration: 0,
      whenReady: () => new Promise(() => {}),
    });
    cal.mount();
    await frame();
    expect(root().querySelector('.war-calendar__placeholder')?.textContent).toBe('Loading');
    cal.destroy();
    expect(cal.resources.timers).toBe(0);
  });
});

describe('CALE-A01-F21 resize observation', () => {
  it('debounces layout until the size is stable', async () => {
    let notify: () => void = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          notify = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    const cal = make({ resizeDebounce: 40 });
    cal.mount();
    const sizes: unknown[] = [];
    cal.on('resize', (s) => sizes.push(s));
    rect.width = 500;
    notify();
    await new Promise((r) => setTimeout(r, 20));
    notify();
    await new Promise((r) => setTimeout(r, 25));
    expect(sizes).toHaveLength(0);
    await new Promise((r) => setTimeout(r, 40));
    expect(sizes).toHaveLength(1);
  });

  it('does not observe when autoResize is off and updateSize still works', () => {
    const observe = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;
        disconnect() {}
      },
    );
    const cal = make({ autoResize: false });
    cal.mount();
    expect(observe).not.toHaveBeenCalled();
    rect.width = 300;
    cal.updateSize();
    expect(cal.activeBreakpoint).toBe('xs');
  });

  it('falls back to the window resize listener without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const cal = make();
    cal.mount();
    rect.width = 300;
    window.dispatchEvent(new Event('resize'));
    await frame();
    expect(cal.activeBreakpoint).toBe('xs');
  });
});

describe('CALE-A01-F22 density and theming', () => {
  it('changes density in exactly one layout pass', () => {
    const cal = make({ view: 'week', sizing: 'fixed', scrollPreservation: 'time' });
    cal.mount();
    const passes = cal.layoutPasses;
    cal.setOptions({ density: 'comfortable' });
    cal.flush();
    expect(cal.layoutPasses).toBe(passes + 1);
    expect(root().dataset.density).toBe('comfortable');
    const header = host.querySelector<HTMLElement>('.war-calendar__header') as HTMLElement;
    expect(header.style.padding).toContain('0.75rem');
    expect(header.style.padding).toContain('--war-cal-region-padding');
  });

  it('applies the theme class and swaps it', () => {
    const cal = make({ themeClass: 'dark-theme' });
    cal.mount();
    expect(root().classList.contains('dark-theme')).toBe(true);
    cal.setOptions({ themeClass: 'other' });
    cal.flush();
    expect(root().classList.contains('dark-theme')).toBe(false);
    expect(root().classList.contains('other')).toBe(true);
  });
});

describe('CALE-A01-F23 direction', () => {
  it('sets dir on the root and follows an ancestor in auto mode', () => {
    const cal = make({ direction: 'rtl' });
    cal.mount();
    expect(root().getAttribute('dir')).toBe('rtl');
    cal.setOptions({ direction: 'auto' });
    cal.flush();
    expect(root().getAttribute('dir')).toBe('ltr');
    host.setAttribute('dir', 'rtl');
    cal.updateSize();
    expect(root().getAttribute('dir')).toBe('rtl');
  });

  it('uses no physical left or right offsets in shell styles', () => {
    const cal = make({ view: 'week', direction: 'rtl' });
    cal.mount();
    const styles = [...root().querySelectorAll<HTMLElement>('[style]')].map(
      (e) => e.getAttribute('style') ?? '',
    );
    expect(styles.join(';')).not.toMatch(
      /(^|[;\s])(left|right|margin-left|margin-right|padding-left|padding-right):/,
    );
  });
});

describe('CALE-A01-F24 hidden containers', () => {
  it('defers layout while hidden and runs it when visible', () => {
    rect = { width: 0, height: 0 };
    const cal = make({ deferLayoutWhenHidden: true });
    const deferred = vi.fn();
    cal.on('layoutdeferred', deferred);
    cal.mount();
    expect(deferred).toHaveBeenCalledTimes(1);
    expect(cal.layoutPasses).toBe(0);
    expect(root().children).toHaveLength(0);
    rect = { width: 700, height: 400 };
    cal.updateSize();
    expect(cal.layoutPasses).toBe(1);
    expect(root().querySelector('table')).not.toBeNull();
  });

  it('renders anyway when the option is off and can be destroyed while deferred', () => {
    rect = { width: 0, height: 0 };
    const off = make();
    off.mount();
    expect(off.layoutPasses).toBe(1);
    off.destroy();
    const cal = new WarCalendar(host, { deferLayoutWhenHidden: true });
    calendar = cal;
    cal.mount();
    cal.destroy();
    expect(cal.resources).toEqual({ listeners: 0, observers: 0, timers: 0 });
  });
});

describe('CALE-A01-F25 instance isolation', () => {
  it('generates unique ids even for equal prefixes and keeps events separate', () => {
    const second = document.createElement('div');
    document.body.append(second);
    const a = make({ idPrefix: 'same' });
    const b = new WarCalendar(second, { idPrefix: 'same' });
    a.mount();
    b.mount();
    expect(a.instanceId).not.toBe(b.instanceId);
    const ids = [...document.querySelectorAll('[id]')]
      .map((e) => e.id)
      .filter((id) => id.startsWith('same-'));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(6);
    const heard = vi.fn();
    b.on('update', heard);
    a.setOptions({ label: 'only a' });
    a.flush();
    expect(heard).not.toHaveBeenCalled();
    b.destroy();
    second.remove();
    expect(a.mounted).toBe(true);
  });

  it('exposes instances only in development mode and nests inside regions', () => {
    const cal = make();
    expect(WarCalendar.instances).toEqual([]);
    WarCalendar.development = true;
    expect(WarCalendar.instances).toContain(cal);
    const inner = document.createElement('div');
    const nested = new WarCalendar(inner, {});
    cal.setOptions({ footerContent: inner });
    cal.mount();
    nested.mount();
    expect(host.querySelectorAll('.war-calendar')).toHaveLength(2);
    nested.destroy();
  });
});

describe('CALE-A01-F26 print layout', () => {
  it('removes scrolling and restores sizing and scroll position', () => {
    const cal = make({ view: 'week', sizing: 'fixed', width: 600, height: 300, toolbarContent: 'T' });
    cal.mount();
    const body = host.querySelector<HTMLElement>('.war-calendar__body') as HTMLElement;
    body.scrollTop = 120;
    const before = root().getAttribute('style');
    const events: string[] = [];
    cal.on('beforeprint', () => void events.push('before'));
    cal.on('afterprint', () => void events.push('after'));
    cal.enterPrintLayout();
    for (const el of [root(), body]) expect(el.style.overflow).toBe('visible');
    expect(host.querySelector<HTMLElement>('.war-calendar__toolbar')?.style.display).toBe('none');
    body.scrollTop = 0;
    cal.exitPrintLayout();
    expect(root().getAttribute('style')).toBe(before);
    expect(body.scrollTop).toBe(120);
    expect(events).toEqual(['before', 'after']);
  });

  it('follows the window print events in auto mode', () => {
    const cal = make({ printMode: 'auto' });
    cal.mount();
    window.dispatchEvent(new Event('beforeprint'));
    expect(root().style.overflow).toBe('visible');
    window.dispatchEvent(new Event('afterprint'));
    expect(root().style.overflow).toBe('hidden');
  });
});

describe('CALE-A01-F27 layout debug', () => {
  it('builds the report warnings without any overlay code', () => {
    const report = buildLayoutReport({
      sizing: 'fill',
      breakpoint: 'sm',
      root: { width: 100, height: 0 },
      parent: { width: 100, height: 0 },
      regions: {},
      hidden: false,
    });
    expect(report.warnings).toContain('parent height is 0, fill mode cannot resolve');
  });

  it('renders an inert overlay only after enableLayoutDebug and removes it when off', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    rect = { width: 700, height: 0 };
    const cal = make({ sizing: 'fill', debugLayout: true });
    cal.mount();
    expect(root().querySelector('.war-calendar__debug')).toBeNull();
    expect(warn.mock.calls.some(([m]) => /enableLayoutDebug/.test(String(m)))).toBe(true);
    enableLayoutDebug();
    cal.setOptions({ label: 'again' });
    cal.flush();
    const overlay = root().querySelector<HTMLElement>('.war-calendar__debug');
    expect(overlay?.style.pointerEvents).toBe('none');
    expect(overlay?.style.position).toBe('absolute');
    expect(overlay?.textContent).toContain('parent height is 0, fill mode cannot resolve');
    cal.setOptions({ debugLayout: false });
    cal.flush();
    expect(root().querySelector('.war-calendar__debug')).toBeNull();
  });
});
