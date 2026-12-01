import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  mergeOptions,
  resolveBreakpoint,
  resolveLayeredOptions,
  WarCalendarResponsive,
  type OptionsResolvedDetail,
} from './war-calendar-responsive.js';

interface Opts {
  showFooter: boolean;
  showToolbar: boolean;
  toolbar: { layout: string; density: string };
  view: string;
}

const defaults: Opts = {
  showFooter: true,
  showToolbar: true,
  toolbar: { layout: 'full', density: 'comfortable' },
  view: 'month',
};

let host: HTMLElement;
let controller: WarCalendarResponsive<Opts> | undefined;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  controller?.destroy();
  controller = undefined;
  host.remove();
  vi.restoreAllMocks();
});

function stubWidth(el: HTMLElement, initial: number) {
  const state = { width: initial };
  vi.spyOn(el, 'getBoundingClientRect').mockImplementation(
    () => ({ width: state.width }) as DOMRect,
  );
  return state;
}

describe('resolveBreakpoint', () => {
  it('picks the largest minimum width that fits', () => {
    const map = { xs: 0, md: 768, xl: 1280 };
    expect(resolveBreakpoint(0, map)).toBe('xs');
    expect(resolveBreakpoint(767, map)).toBe('xs');
    expect(resolveBreakpoint(768, map)).toBe('md');
    expect(resolveBreakpoint(5000, map)).toBe('xl');
    expect(resolveBreakpoint(-5, map)).toBe('xs');
  });

  it('throws for an empty map', () => {
    expect(() => resolveBreakpoint(10, {})).toThrow(RangeError);
  });
});

describe('CALE-A01-F10 precedence and merge', () => {
  it('layers defaults, base, override and pinned (matrix)', () => {
    const resolved = resolveLayeredOptions<Opts>({
      defaults,
      base: { showToolbar: false, toolbar: { density: 'compact' } },
      override: {
        showToolbar: true,
        toolbar: { layout: 'menu' },
        view: 'list',
      },
      pinned: { view: 'month' },
    });
    expect(resolved).toEqual({
      showFooter: true, // defaults
      showToolbar: true, // override beats base
      toolbar: { layout: 'menu', density: 'compact' }, // deep merge
      view: 'month', // pinned beats override
    });
  });

  it('deep-merges plain objects, replaces arrays and does not mutate inputs', () => {
    const target = { a: { x: 1, y: 2 }, list: [1, 2] };
    const source = { a: { y: 3 }, list: [9] };
    const out = mergeOptions(target, source);
    expect(out).toEqual({ a: { x: 1, y: 3 }, list: [9] });
    expect(target).toEqual({ a: { x: 1, y: 2 }, list: [1, 2] });
    expect(source).toEqual({ a: { y: 3 }, list: [9] });
  });

  it('skips undefined values', () => {
    expect(mergeOptions({ a: 1 }, { a: undefined })).toEqual({ a: 1 });
  });

  it('applies overrides per breakpoint and reverts on leaving it', () => {
    const state = stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      responsive: { xs: { showFooter: false, view: 'list' } },
    });
    controller.start();
    expect(controller.breakpoint).toBe('xs');
    expect(controller.resolvedOptions.showFooter).toBe(false);
    expect(controller.resolvedOptions.view).toBe('list');
    state.width = 900;
    controller.update();
    expect(controller.breakpoint).toBe('md');
    expect(controller.resolvedOptions).toEqual(defaults);
  });

  it('emits optionsresolved once per breakpoint change with changed keys', () => {
    const state = stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      responsive: { xs: { showFooter: false, view: 'list' } },
    });
    const events: OptionsResolvedDetail<Opts>[] = [];
    controller.on('optionsresolved', (detail) => events.push(detail));
    controller.start();
    expect(events).toHaveLength(1);
    state.width = 900;
    controller.update();
    expect(events).toHaveLength(2);
    expect(events[1]?.breakpoint).toBe('md');
    expect([...(events[1]?.changed ?? [])].sort()).toEqual(['showFooter', 'view']);
  });

  it('keeps pinned runtime options across breakpoint changes', () => {
    const state = stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      responsive: { xs: { view: 'list' } },
    });
    controller.start();
    controller.setOptions({ view: 'week' }, { pinned: true });
    expect(controller.resolvedOptions.view).toBe('week');
    state.width = 900;
    controller.update();
    expect(controller.resolvedOptions.view).toBe('week');
    controller.unpin('view');
    expect(controller.resolvedOptions.view).toBe('month');
  });

  it('non-pinned setOptions changes the base layer under overrides', () => {
    stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      responsive: { xs: { view: 'list' } },
    });
    controller.start();
    controller.setOptions({ view: 'week', showFooter: false });
    expect(controller.resolvedOptions.view).toBe('list');
    expect(controller.resolvedOptions.showFooter).toBe(false);
  });

  it('warns about unknown keys and still renders', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      responsive: {
        xs: { showFooter: false, bogus: 1, toolbar: { nope: 'x' } } as never,
      },
    });
    controller.start();
    expect(warn).toHaveBeenCalledTimes(2);
    expect(controller.resolvedOptions.showFooter).toBe(false);
    expect('bogus' in controller.resolvedOptions).toBe(false);
  });

  it('prevents breakpoint oscillation with at most 2 re-evaluations', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let width = 100;
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      breakpointSource: 'viewport',
      viewportWidth: () => width,
    });
    let commits = 0;
    controller.on('optionsresolved', () => {
      commits += 1;
      width = width === 100 ? 900 : 100; // the "layout" flips the width again
    });
    controller.start();
    expect(commits).toBe(1 + WarCalendarResponsive.maxReevaluations);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('CALE-A01-F11 breakpoint source', () => {
  it('evaluates container instances independently', () => {
    const other = document.createElement('div');
    document.body.append(other);
    stubWidth(host, 300);
    stubWidth(other, 900);
    controller = new WarCalendarResponsive<Opts>(host, { defaults });
    const second = new WarCalendarResponsive<Opts>(other, { defaults });
    controller.start();
    second.start();
    expect(controller.breakpoint).toBe('xs');
    expect(second.breakpoint).toBe('md');
    second.destroy();
    other.remove();
  });

  it('uses the viewport width and follows window resize', () => {
    let width = 500;
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      breakpointSource: 'viewport',
      viewportWidth: () => width,
    });
    controller.start();
    expect(controller.breakpoint).toBe('sm');
    const changes: unknown[] = [];
    controller.on('breakpointchange', (detail) => changes.push(detail));
    width = 1100;
    window.dispatchEvent(new Event('resize'));
    expect(controller.breakpoint).toBe('lg');
    expect(changes).toEqual([{ from: 'sm', to: 'lg' }]);
  });

  it('re-evaluates immediately when the source changes', () => {
    stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      viewportWidth: () => 1100,
    });
    controller.start();
    const changes: unknown[] = [];
    controller.on('breakpointchange', (detail) => changes.push(detail));
    controller.setBreakpointSource('viewport');
    expect(controller.breakpoint).toBe('lg');
    expect(changes).toEqual([{ from: 'xs', to: 'lg' }]);
    controller.setBreakpointSource('container');
    expect(controller.breakpoint).toBe('xs');
    expect(changes).toHaveLength(2);
  });

  it('does not emit breakpointchange when the result is the same', () => {
    stubWidth(host, 300);
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      viewportWidth: () => 200,
    });
    controller.start();
    const changes: unknown[] = [];
    controller.on('breakpointchange', (detail) => changes.push(detail));
    controller.setBreakpointSource('viewport');
    expect(changes).toHaveLength(0);
  });

  it('does not emit breakpointchange on the initial evaluation', () => {
    stubWidth(host, 900);
    controller = new WarCalendarResponsive<Opts>(host, { defaults });
    const changes: unknown[] = [];
    controller.on('breakpointchange', (detail) => changes.push(detail));
    controller.start();
    expect(changes).toHaveLength(0);
    expect(controller.breakpoint).toBe('md');
  });

  it('falls back to initialBreakpoint when no width is available', () => {
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      breakpointSource: 'viewport',
      viewportWidth: () => undefined,
      initialBreakpoint: 'lg',
    });
    controller.start();
    expect(controller.breakpoint).toBe('lg');
  });

  it('stops reacting after destroy', () => {
    let width = 100;
    controller = new WarCalendarResponsive<Opts>(host, {
      defaults,
      breakpointSource: 'viewport',
      viewportWidth: () => width,
    });
    controller.start();
    controller.destroy();
    width = 1100;
    window.dispatchEvent(new Event('resize'));
    expect(controller.breakpoint).toBe('xs');
  });
});