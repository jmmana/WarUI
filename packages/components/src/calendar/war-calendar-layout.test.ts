import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';
import { resolveSizing, parseAspectRatio } from './sizing.js';
import { normalizeBreakpoints, pickBreakpoint } from './breakpoints.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let hostWidth = 700;
let hostHeight = 500;

/** jsdom has no layout: derive rects from inline sizes and a simulated host. */
function px(value: string, parent: number): number | undefined {
  if (value.endsWith('px')) return parseFloat(value);
  if (value.endsWith('%')) return (parseFloat(value) / 100) * parent;
  return undefined;
}

beforeEach(() => {
  hostWidth = 700;
  hostHeight = 500;
  host = document.createElement('div');
  document.body.append(host);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this === host) return new DOMRect(0, 0, hostWidth, hostHeight);
    if (this.classList.contains('war-calendar')) {
      let width = px(this.style.inlineSize, hostWidth) ?? hostWidth;
      let height = px(this.style.blockSize, hostHeight) ?? 300;
      const minW = px(this.style.minInlineSize, hostWidth);
      const maxW = px(this.style.maxInlineSize, hostWidth);
      const maxH = px(this.style.maxBlockSize, hostHeight);
      const minH = px(this.style.minBlockSize, hostHeight);
      if (maxW !== undefined) width = Math.min(width, maxW);
      if (minW !== undefined) width = Math.max(width, minW);
      if (maxH !== undefined) height = Math.min(height, maxH);
      if (minH !== undefined) height = Math.max(height, minH);
      return new DOMRect(0, 0, width, height);
    }
    return new DOMRect();
  });
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  WarCalendar.development = false;
  vi.restoreAllMocks();
});

const mount = (options: WarCalendarOptions = {}) => {
  calendar = new WarCalendar(host, options);
  calendar.mount();
  return calendar;
};
const root = () => host.querySelector<HTMLElement>('.war-calendar') as HTMLElement;
const body = () => host.querySelector<HTMLElement>('.war-calendar__body') as HTMLElement;
const frame = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('CALE-A01-F04 fixed sizing', () => {
  it('sizes the root to the configured box and scrolls the body only', () => {
    mount({ sizing: 'fixed', width: 600, height: 400 });
    expect(root().style.inlineSize).toBe('600px');
    expect(root().style.blockSize).toBe('400px');
    expect(root().style.overflow).toBe('hidden');
    expect(body().style.overflow).toBe('auto');
    expect(root().getBoundingClientRect().width).toBe(600);
  });

  it('accepts CSS lengths and rejects invalid values keeping the previous one', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const cal = mount({ sizing: 'fixed', width: '30rem', height: 400 });
    expect(root().style.inlineSize).toBe('30rem');
    cal.setOptions({ width: -5, height: Number.NaN });
    cal.flush();
    expect(root().style.inlineSize).toBe('30rem');
    expect(root().style.blockSize).toBe('400px');
    expect(warn).toHaveBeenCalled();
  });

  it('emits one resize event per change without remounting', () => {
    const cal = mount({ sizing: 'fixed', width: 600, height: 400 });
    const sizes: unknown[] = [];
    cal.on('resize', (size) => sizes.push(size));
    const before = root();
    cal.setOptions({ width: 800 });
    cal.flush();
    expect(sizes).toHaveLength(1);
    expect(sizes[0]).toMatchObject({ width: 800, height: 400, previousWidth: 600, previousHeight: 400 });
    expect(root()).toBe(before);
  });

  it('warns in development mode when the height is below the chrome height', () => {
    WarCalendar.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get: () => 120,
    });
    mount({ sizing: 'fixed', width: 300, height: 100 });
    expect(warn.mock.calls.some(([m]) => /body collapses/.test(String(m)))).toBe(true);
    delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight;
  });
});

describe('CALE-A01-F05 auto sizing', () => {
  it('does not scroll the body and fires contentheight when the content changes', () => {
    const cal = mount({ sizing: 'auto' });
    expect(root().style.blockSize).toBe('auto');
    expect(body().style.overflow).toBe('visible');
    const heights: number[] = [];
    cal.on('contentheight', ({ height }) => heights.push(height));
    cal.setOptions({ maxHeight: 200 });
    cal.flush();
    expect(root().style.maxBlockSize).toBe('200px');
    expect(body().style.overflow).toBe('auto');
    expect(heights).toEqual([200]);
  });

  it('switches view and fixed weeks', () => {
    const cal = mount({ sizing: 'auto' });
    const rows = () => host.querySelectorAll('tbody tr').length;
    expect(rows()).toBe(5);
    cal.setOptions({ fixedWeeks: true });
    cal.flush();
    expect(rows()).toBe(6);
    cal.setView('week');
    expect(host.querySelector('[role="grid"]')).not.toBeNull();
  });
});

describe('CALE-A01-F06 fill sizing', () => {
  it('fills the parent and reports resize once per frame of observer callbacks', async () => {
    let notify: (() => void) | undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const cal = mount({ sizing: 'fill' });
    expect(root().style.blockSize).toBe('100%');
    const sizes: unknown[] = [];
    cal.on('resize', (size) => sizes.push(size));
    const passes = cal.layoutPasses;
    hostWidth = 500;
    for (let i = 0; i < 10; i += 1) notify?.();
    await frame();
    expect(sizes).toHaveLength(1);
    expect(cal.layoutPasses).toBe(passes);
    vi.unstubAllGlobals();
  });

  it('warns in development mode for a parent with zero height', () => {
    WarCalendar.development = true;
    hostHeight = 0;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mount({ sizing: 'fill' });
    expect(warn.mock.calls.some(([m]) => /zero height/.test(String(m)))).toBe(true);
  });
});

describe('CALE-A01-F07 aspect sizing', () => {
  it('parses ratios', () => {
    expect(parseAspectRatio(1.5)).toBe(1.5);
    expect(parseAspectRatio('16/9')).toBeCloseTo(16 / 9);
    expect(parseAspectRatio(0)).toBeNull();
    expect(parseAspectRatio(Number.POSITIVE_INFINITY)).toBeNull();
    expect(parseAspectRatio('x')).toBeNull();
  });

  it('derives the root height from the width', () => {
    mount({ sizing: 'aspect', aspectRatio: 2 });
    expect(root().style.blockSize).toBe('350px');
    hostWidth = 400;
    calendar?.updateSize();
    expect(root().style.blockSize).toBe('200px');
  });

  it('applies the ratio to the body only with aspectTarget body', () => {
    mount({ sizing: 'aspect', aspectRatio: '2/1', aspectTarget: 'body' });
    expect(root().style.blockSize).toBe('auto');
    expect(body().style.blockSize).toBe('350px');
  });

  it('falls back to the default ratio with a warning for invalid ratios', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mount({ sizing: 'aspect', aspectRatio: -1 });
    expect(calendar?.defaults.aspectRatio).toBe(1.35);
    expect(warn).toHaveBeenCalled();
  });
});

describe('CALE-A01-F08 size constraints', () => {
  it('emits constraints as min and max after the mode calculation', () => {
    mount({ sizing: 'fill', minWidth: 320, maxHeight: '700px' });
    expect(root().style.minInlineSize).toBe('320px');
    expect(root().style.maxBlockSize).toBe('700px');
    hostWidth = 200;
    calendar?.updateSize();
    expect(root().getBoundingClientRect().width).toBe(320);
  });

  it('lets the minimum win and warns when min is greater than max', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const styles = resolveSizing(
      {
        sizing: 'fill', width: null, height: null, aspectRatio: 1, aspectTarget: 'root',
        minWidth: '30rem', maxWidth: 100, minHeight: null, maxHeight: null,
      },
      null,
    );
    expect(styles.warnings.join()).toMatch(/minimum wins/);
    mount({ sizing: 'fill', minHeight: 500, maxHeight: 100 });
    expect(warn.mock.calls.some(([m]) => /minimum wins/.test(String(m)))).toBe(true);
  });

  it('keeps the constraint over the ratio in aspect mode and removes constraints at runtime', () => {
    const cal = mount({ sizing: 'aspect', aspectRatio: 1, minHeight: 900 });
    expect(root().getBoundingClientRect().height).toBe(900);
    cal.setOptions({ minHeight: null });
    cal.flush();
    expect(root().style.minBlockSize).toBe('');
  });
});

describe('CALE-A01-F09 breakpoints', () => {
  it('uses inclusive min-width semantics and normalizes order', () => {
    const list = normalizeBreakpoints({ lg: 900, xs: 0, md: 480 });
    expect(list.map((b) => b.name)).toEqual(['xs', 'md', 'lg']);
    expect(pickBreakpoint(list, 479)).toBe('xs');
    expect(pickBreakpoint(list, 480)).toBe('md');
    expect(pickBreakpoint(list, 5000)).toBe('lg');
  });

  it('rejects duplicate names and defaults an empty definition', () => {
    expect(() =>
      normalizeBreakpoints([
        { name: 'a', min: 0 },
        { name: 'a', min: 5 },
      ]),
    ).toThrow(/duplicate/);
    expect(normalizeBreakpoints({})).toEqual([{ name: 'default', min: 0 }]);
  });

  it('exposes the breakpoint as attribute and class and fires only on change', () => {
    const cal = mount();
    expect(cal.activeBreakpoint).toBe('sm');
    expect(root().dataset.breakpoint).toBe('sm');
    expect(root().classList.contains('war-calendar--bp-sm')).toBe(true);
    const changes: unknown[] = [];
    cal.on('breakpointchange', (c) => changes.push(c));
    hostWidth = 710;
    cal.updateSize();
    expect(changes).toHaveLength(0);
    hostWidth = 300;
    cal.updateSize();
    expect(changes).toEqual([{ from: 'sm', to: 'xs' }]);
    expect(root().classList.contains('war-calendar--bp-sm')).toBe(false);
    cal.setOptions({ breakpoints: { small: 0, big: 250 } });
    cal.updateSize();
    expect(cal.activeBreakpoint).toBe('big');
  });
});

describe('CALE-A01-F10 responsive overrides', () => {
  const responsive = { xs: { showFooter: false, label: 'Narrow' }, md: { showFooter: true } };

  it('applies overrides per breakpoint and reverts to the base options', () => {
    hostWidth = 300;
    const cal = mount({ responsive, footerContent: 'F' });
    expect(cal.activeBreakpoint).toBe('xs');
    expect(host.querySelector('.war-calendar__footer')).toBeNull();
    expect(cal.resolvedOptions.label).toBe('Narrow');
    const events: unknown[] = [];
    cal.on('optionsresolved', (e) => events.push(e));
    hostWidth = 800;
    cal.updateSize();
    expect(host.querySelector('.war-calendar__footer')).not.toBeNull();
    expect(cal.resolvedOptions.label).toBe('Calendar');
    expect(events).toHaveLength(1);
  });

  it('applies the override in a single layout pass', () => {
    hostWidth = 800;
    const cal = mount({ responsive });
    const passes = cal.layoutPasses;
    hostWidth = 300;
    cal.updateSize();
    expect(cal.layoutPasses).toBe(passes + 1);
  });

  it('lets pinned runtime options outrank breakpoint overrides', () => {
    hostWidth = 300;
    const cal = mount({ responsive });
    cal.setOptions({ label: 'Pinned' }, { pinned: true });
    cal.flush();
    expect(cal.resolvedOptions.label).toBe('Pinned');
  });

  it('warns about unknown override keys but keeps rendering', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    hostWidth = 300;
    mount({ responsive: { xs: { nope: 1, showFooter: false } } });
    expect(warn.mock.calls.some(([m]) => /unknown option "nope"/.test(String(m)))).toBe(true);
    expect(host.querySelector('.war-calendar__footer')).toBeNull();
  });

  it('terminates when an override changes the width', () => {
    hostWidth = 800;
    const cal = mount({ responsive: { md: { sizing: 'fixed', width: 100 }, xs: { sizing: 'fixed', width: 900 } } });
    expect(['xs', 'md', 'lg']).toContain(cal.activeBreakpoint);
  });
});

describe('CALE-A01-F11 breakpoint source', () => {
  it('evaluates each container independently', () => {
    const cal = mount({ breakpointSource: 'container' });
    expect(cal.activeBreakpoint).toBe('sm');
  });

  it('uses the window width for the viewport source and re-evaluates on switch', () => {
    const cal = mount();
    const changes: unknown[] = [];
    cal.on('breakpointchange', (c) => changes.push(c));
    vi.stubGlobal('innerWidth', 1100);
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1100 });
    cal.setOptions({ breakpointSource: 'viewport' });
    cal.flush();
    expect(cal.activeBreakpoint).toBe('lg');
    expect(changes).toEqual([{ from: 'sm', to: 'lg' }]);
    vi.unstubAllGlobals();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
  });
});
