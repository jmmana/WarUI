import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import { attachLayoutDebug, getLayoutReport } from './war-calendar-debug.js';

const cleanups: Array<() => void> = [];

function rect(width: number, height: number): DOMRect {
  return {
    width,
    height,
    left: 0,
    top: 0,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  };
}

function setup(mount = true) {
  const host = document.createElement('div');
  document.body.append(host);
  const calendar = new WarCalendar(host);
  if (mount) calendar.mount();
  cleanups.push(() => {
    calendar.unmount();
    host.remove();
  });
  return { host, calendar };
}

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('CALE-A01-F27 layout debug overlay', () => {
  it('returns the documented report shape', () => {
    const { host, calendar } = setup();
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(rect(300, 200));
    const report = getLayoutReport(calendar, () => ({
      sizingMode: 'fixed',
      breakpoint: 'md',
    }));
    expect(report).toMatchObject({
      mounted: true,
      sizingMode: 'fixed',
      breakpoint: 'md',
      direction: 'ltr',
      dimensions: { width: 300, height: 200 },
      warnings: [],
    });
    expect(Object.keys(report.regions)).toEqual([
      'header',
      'toolbar',
      'body',
      'footer',
    ]);
    expect(report.regions.body).not.toBeNull();
    expect(Array.isArray(report.scroll)).toBe(true);
  });

  it('reports the fill-mode warning for a zero-height parent', () => {
    const { host, calendar } = setup();
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(rect(300, 0));
    const report = getLayoutReport(calendar, () => ({ sizingMode: 'fill-parent' }));
    expect(report.warnings).toContainEqual({
      code: 'host-height-zero',
      message: 'parent height is 0, fill mode cannot resolve',
    });
  });

  it('reports an unmounted calendar with null regions', () => {
    const { host, calendar } = setup(false);
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(rect(300, 200));
    const report = getLayoutReport(calendar);
    expect(report.warnings.map((warning) => warning.code)).toEqual(['not-mounted']);
    expect(report.regions.body).toBeNull();
    expect(report.sizingMode).toBeNull();
  });

  it('renders a non-intrusive aria-hidden overlay and removes it again', () => {
    const { host, calendar } = setup();
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(rect(300, 0));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const regionsBefore = [...calendar.getRegionElement('body')!.parentElement!.children];
    const debug = attachLayoutDebug(calendar, {
      info: () => ({ sizingMode: 'fill-parent' }),
    });
    expect(host.querySelector('[data-war-layout-debug]')).toBeNull();
    debug.debugLayout = true;
    const overlay = host.querySelector<HTMLElement>('[data-war-layout-debug]');
    expect(overlay?.getAttribute('aria-hidden')).toBe('true');
    expect(overlay?.style.position).toBe('absolute');
    expect(overlay?.style.pointerEvents).toBe('none');
    expect(overlay?.textContent).toContain(
      'parent height is 0, fill mode cannot resolve',
    );
    expect([...calendar.getRegionElement('body')!.parentElement!.children]).toEqual(
      regionsBefore,
    );
    expect(host.style.position).toBe('relative');
    debug.debugLayout = false;
    expect(host.querySelector('[data-war-layout-debug]')).toBeNull();
    expect(host.style.position).toBe('');
    debug.dispose();
  });

  it('logs each warning once and clears it after the layout is fixed', () => {
    const { host, calendar } = setup();
    const heights = { value: 0 };
    vi.spyOn(host, 'getBoundingClientRect').mockImplementation(() =>
      rect(300, heights.value),
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const debug = attachLayoutDebug(calendar, { debugLayout: true });
    debug.refresh();
    expect(warn).toHaveBeenCalledTimes(1);
    heights.value = 200;
    debug.refresh();
    expect(host.querySelector('[data-war-layout-debug]')?.textContent).not.toContain(
      'warning:',
    );
    debug.dispose();
  });

  it('makes no network requests', () => {
    const { calendar } = setup();
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const debug = attachLayoutDebug(calendar, { debugLayout: true });
    debug.getLayoutReport();
    debug.dispose();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('keeps overlays separate across instances', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const a = setup();
    const b = setup();
    const first = attachLayoutDebug(a.calendar, { debugLayout: true });
    const second = attachLayoutDebug(b.calendar, { debugLayout: true });
    expect(a.host.querySelectorAll('[data-war-layout-debug]')).toHaveLength(1);
    expect(b.host.querySelectorAll('[data-war-layout-debug]')).toHaveLength(1);
    first.debugLayout = false;
    expect(a.host.querySelector('[data-war-layout-debug]')).toBeNull();
    expect(b.host.querySelector('[data-war-layout-debug]')).not.toBeNull();
    first.dispose();
    second.dispose();
  });

  it('is safe when toggled off while a resize callback is pending', () => {
    const { host, calendar } = setup();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    let callback: (() => void) | undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          callback = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    const debug = attachLayoutDebug(calendar, { debugLayout: true });
    debug.debugLayout = false;
    expect(() => callback?.()).not.toThrow();
    expect(host.querySelector('[data-war-layout-debug]')).toBeNull();
    debug.dispose();
  });

  it('redraws when a region is shown or hidden', () => {
    const { host, calendar } = setup();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const debug = attachLayoutDebug(calendar, { debugLayout: true });
    calendar.setOptions({ showFooter: false });
    calendar.flush();
    expect(host.querySelector('[data-war-layout-debug]')?.textContent).toContain(
      'footer: hidden',
    );
    debug.dispose();
  });
});