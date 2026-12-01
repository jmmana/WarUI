import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import {
  DEFAULT_ASPECT_RATIO,
  DEFAULT_BREAKPOINTS,
  WarCalendarLayout,
  clampDimension,
  computeAspectHeight,
  evaluateBreakpoint,
  normalizeBreakpoints,
  parseAspectRatio,
  resolveAspectRatio,
  resolveAspectSize,
  resolveConstraints,
} from './war-calendar-layout.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let layout: WarCalendarLayout | undefined;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  layout?.detach();
  layout = undefined;
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  vi.restoreAllMocks();
});

/** Mounts a calendar and stubs measurements (jsdom has no layout). */
function setup(state: { width: number }, chromeEach = 20): HTMLElement {
  calendar = new WarCalendar(host, { toolbarContent: 'T', footerContent: 'F' });
  calendar.mount();
  const root = calendar.getRegionElement('body')?.parentElement as HTMLElement;
  vi.spyOn(root, 'getBoundingClientRect').mockImplementation(
    () => ({ width: state.width, height: 0 }) as DOMRect,
  );
  for (const name of ['header', 'toolbar', 'footer']) {
    const element = calendar.getRegionElement(name);
    if (element) {
      vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
        width: 0,
        height: chromeEach,
      } as DOMRect);
    }
  }
  return root;
}

const blockSize = (root: HTMLElement) =>
  parseFloat(root.style.getPropertyValue('block-size'));

describe('CALE-A01-F07 aspect ratio parsing', () => {
  it('accepts numbers and w/h strings', () => {
    expect(parseAspectRatio(1.5)).toBe(1.5);
    expect(parseAspectRatio('16/9')).toBeCloseTo(16 / 9, 10);
    expect(parseAspectRatio(' 4 / 3 ')).toBeCloseTo(4 / 3, 10);
  });

  it('rejects zero, negative, non-finite and malformed ratios', () => {
    for (const value of [0, -1, NaN, Infinity, '3/0', '0/3', 'abc', '1.5', '', null, undefined]) {
      expect(parseAspectRatio(value)).toBeUndefined();
    }
  });

  it('falls back to the default with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveAspectRatio(0)).toBe(DEFAULT_ASPECT_RATIO);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(resolveAspectRatio('2/1')).toBe(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('CALE-A01-F07 aspect computation', () => {
  it('computes width / ratio for the root target', () => {
    expect(computeAspectHeight(700, 1.35, 'root', 60)).toBeCloseTo(700 / 1.35, 6);
  });

  it('adds the chrome on top for the body target', () => {
    expect(computeAspectHeight(700, 1.35, 'body', 60)).toBeCloseTo(700 / 1.35 + 60, 6);
  });

  it('handles extremely narrow widths without negative sizes', () => {
    expect(computeAspectHeight(0, 1.35)).toBe(0);
    expect(computeAspectHeight(-5, 1.35, 'body', 10)).toBe(10);
  });

  it('keeps the ratio height when the chrome alone exceeds it (root target)', () => {
    const size = resolveAspectSize(100, { ratio: 2, target: 'root', chrome: 200 });
    expect(size.height).toBe(50);
  });
});

describe('CALE-A01-F07 controller', () => {
  it('sets the root height to width / ratio within 1px and follows width and ratio', () => {
    const state = { width: 700 };
    const root = setup(state);
    layout = new WarCalendarLayout(calendar as WarCalendar, {
      sizing: 'aspect',
      aspectRatio: 1.35,
    });
    layout.attach();
    expect(Math.abs(blockSize(root) - 700 / 1.35)).toBeLessThan(1);
    state.width = 500;
    layout.refresh();
    expect(Math.abs(blockSize(root) - 500 / 1.35)).toBeLessThan(1);
    layout.setOptions({ aspectRatio: '3/2' });
    expect(Math.abs(blockSize(root) - 500 / 1.5)).toBeLessThan(1);
  });

  it('adds the measured chrome for aspectTarget body', () => {
    const root = setup({ width: 700 }, 20);
    layout = new WarCalendarLayout(calendar as WarCalendar, {
      sizing: 'aspect',
      aspectRatio: 1.35,
      aspectTarget: 'body',
    });
    layout.attach();
    expect(Math.abs(blockSize(root) - (700 / 1.35 + 60))).toBeLessThan(1);
  });

  it('lets the body scroll in aspect mode and restores it afterwards', () => {
    const root = setup({ width: 700 });
    const body = calendar?.getRegionElement('body') as HTMLElement;
    layout = new WarCalendarLayout(calendar as WarCalendar, { sizing: 'aspect' });
    layout.attach();
    expect(body.style.getPropertyValue('overflow')).toBe('auto');
    layout.setOptions({ sizing: 'fill' });
    expect(body.style.getPropertyValue('overflow')).toBe('');
    expect(root.style.getPropertyValue('block-size')).toBe('100%');
  });

  it('does not touch the height for other sizing modes', () => {
    const root = setup({ width: 700 });
    layout = new WarCalendarLayout(calendar as WarCalendar, { sizing: 'fill' });
    layout.attach();
    expect(root.style.getPropertyValue('block-size')).toBe('100%');
  });

  it('warns and uses the default for an invalid ratio', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const root = setup({ width: 700 });
    layout = new WarCalendarLayout(calendar as WarCalendar, {
      sizing: 'aspect',
      aspectRatio: -2,
    });
    layout.attach();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(Math.abs(blockSize(root) - 700 / DEFAULT_ASPECT_RATIO)).toBeLessThan(1);
  });

  it('rejects an invalid aspectTarget without changing state', () => {
    calendar = new WarCalendar(host);
    layout = new WarCalendarLayout(calendar, { aspectRatio: 2 });
    expect(() => layout?.setOptions({ aspectTarget: 'x' as 'root' })).toThrow(RangeError);
  });

  it('throws when attached before the calendar is mounted', () => {
    calendar = new WarCalendar(host);
    layout = new WarCalendarLayout(calendar);
    expect(() => layout?.attach()).toThrow(/mounted/);
  });
});

describe('CALE-A01-F08 constraints', () => {
  it('converts px and rem to pixels and ignores removed values', () => {
    const resolved = resolveConstraints(
      { minWidth: 320, maxWidth: '40rem', minHeight: null, maxHeight: '100px' },
      10,
    );
    expect(resolved).toEqual({
      minWidth: 320,
      maxWidth: 400,
      minHeight: undefined,
      maxHeight: 100,
    });
  });

  it('lets min win over max and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const resolved = resolveConstraints({ minWidth: 500, maxWidth: 300 });
    expect(resolved.minWidth).toBe(500);
    expect(resolved.maxWidth).toBe(500);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(clampDimension(100, 500, 300)).toBe(500);
  });

  it('warns about and ignores invalid values', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const resolved = resolveConstraints({ minWidth: -1, maxHeight: '10vh' });
    expect(resolved.minWidth).toBeUndefined();
    expect(resolved.maxHeight).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('keeps resolved dimensions inside the constraints for every input', () => {
    const constraints = resolveConstraints({
      minWidth: 320,
      maxWidth: 800,
      minHeight: 200,
      maxHeight: 700,
    });
    for (const width of [0, 100, 320, 500, 800, 2000]) {
      const size = resolveAspectSize(width, { ratio: 1.35, constraints });
      expect(size.width).toBeGreaterThanOrEqual(320);
      expect(size.width).toBeLessThanOrEqual(800);
      expect(size.height).toBeGreaterThanOrEqual(200);
      expect(size.height).toBeLessThanOrEqual(700);
    }
  });

  it('relaxes the ratio when a constraint breaks it', () => {
    const constraints = resolveConstraints({ minHeight: 600 });
    expect(resolveAspectSize(700, { ratio: 1.35, constraints }).height).toBe(600);
    const wide = resolveConstraints({ minWidth: 320 });
    expect(resolveAspectSize(100, { ratio: 2, constraints: wide })).toEqual({
      width: 320,
      height: 160,
    });
  });

  it('applies constraints as CSS on the root in any sizing mode and removes them', () => {
    const root = setup({ width: 700 });
    layout = new WarCalendarLayout(calendar as WarCalendar, {
      sizing: 'fill',
      minWidth: 320,
      maxHeight: 700,
    });
    layout.attach();
    expect(root.style.getPropertyValue('min-inline-size')).toBe('320px');
    expect(root.style.getPropertyValue('max-block-size')).toBe('700px');
    layout.setOptions({ minWidth: undefined });
    expect(root.style.getPropertyValue('min-inline-size')).toBe('');
    expect(root.style.getPropertyValue('max-block-size')).toBe('700px');
  });

  it('applies the height constraint in aspect mode', () => {
    const root = setup({ width: 700 });
    layout = new WarCalendarLayout(calendar as WarCalendar, {
      sizing: 'aspect',
      aspectRatio: 1.35,
      minHeight: 600,
    });
    layout.attach();
    expect(blockSize(root)).toBe(600);
  });
});

describe('CALE-A01-F09 breakpoints', () => {
  it('uses documented defaults', () => {
    expect(DEFAULT_BREAKPOINTS.map((b) => [b.name, b.minWidth])).toEqual([
      ['xs', 0],
      ['sm', 480],
      ['md', 768],
      ['lg', 1024],
    ]);
  });

  it('sorts unsorted definitions by ascending width', () => {
    const list = normalizeBreakpoints({ lg: 900, xs: 0, md: 480 });
    expect(list.map((b) => b.name)).toEqual(['xs', 'md', 'lg']);
  });

  it('accepts the array form and rejects duplicate names', () => {
    expect(
      normalizeBreakpoints([
        { name: 'b', minWidth: 10 },
        { name: 'a', minWidth: 0 },
      ]).map((b) => b.name),
    ).toEqual(['a', 'b']);
    expect(() =>
      normalizeBreakpoints([
        { name: 'a', minWidth: 0 },
        { name: 'a', minWidth: 10 },
      ]),
    ).toThrow(/duplicate breakpoint name "a"/);
  });

  it('rejects invalid names and widths', () => {
    expect(() => normalizeBreakpoints({ 'a b': 0 })).toThrow(TypeError);
    expect(() => normalizeBreakpoints({ a: -1 })).toThrow(RangeError);
    expect(() => normalizeBreakpoints({ a: NaN })).toThrow(RangeError);
  });

  it('yields one implicit default breakpoint for an empty object', () => {
    const list = normalizeBreakpoints({});
    expect(list).toEqual([{ name: 'default', minWidth: 0 }]);
    expect(evaluateBreakpoint(list, 5000)).toBe('default');
  });

  it('evaluates with inclusive min-width semantics', () => {
    const list = normalizeBreakpoints({ xs: 0, sm: 480, md: 900 });
    expect(evaluateBreakpoint(list, 479)).toBe('xs');
    expect(evaluateBreakpoint(list, 480)).toBe('sm');
    expect(evaluateBreakpoint(list, 899.9)).toBe('sm');
    expect(evaluateBreakpoint(list, 900)).toBe('md');
    expect(evaluateBreakpoint(list, 5000)).toBe('md');
  });

  it('uses the smallest entry below every threshold and the later entry on ties', () => {
    expect(evaluateBreakpoint(normalizeBreakpoints({ a: 100, b: 200 }), 50)).toBe('a');
    expect(
      evaluateBreakpoint(
        normalizeBreakpoints([
          { name: 'a', minWidth: 100 },
          { name: 'b', minWidth: 100 },
        ]),
        100,
      ),
    ).toBe('b');
  });

  it('sets the class and data attribute and does not fire on the first evaluation', () => {
    const state = { width: 600 };
    const root = setup(state);
    layout = new WarCalendarLayout(calendar as WarCalendar);
    const events: unknown[] = [];
    layout.on('breakpointchange', (detail) => events.push(detail));
    layout.attach();
    expect(layout.activeBreakpoint).toBe('sm');
    expect(root.getAttribute('data-breakpoint')).toBe('sm');
    expect(root.classList.contains('war-calendar--bp-sm')).toBe(true);
    expect(events).toEqual([]);
  });

  it('fires breakpointchange once per crossing, never on plain resizes', () => {
    const state = { width: 600 };
    const root = setup(state);
    layout = new WarCalendarLayout(calendar as WarCalendar);
    const events: { previous: string; current: string }[] = [];
    layout.on('breakpointchange', ({ previous, current }) =>
      events.push({ previous, current }),
    );
    layout.attach();
    for (const width of [610, 700, 767]) {
      state.width = width;
      layout.refresh();
    }
    expect(events).toEqual([]);
    state.width = 768;
    layout.refresh();
    layout.refresh();
    expect(events).toEqual([{ previous: 'sm', current: 'md' }]);
    expect(root.classList.contains('war-calendar--bp-sm')).toBe(false);
    expect(root.classList.contains('war-calendar--bp-md')).toBe(true);
    state.width = 100;
    layout.refresh();
    expect(events).toHaveLength(2);
  });

  it('re-evaluates immediately when the table changes', () => {
    const root = setup({ width: 600 });
    layout = new WarCalendarLayout(calendar as WarCalendar);
    const events: unknown[] = [];
    layout.on('breakpointchange', (detail) => events.push(detail));
    layout.attach();
    layout.setOptions({ breakpoints: { compact: 0, wide: 500 } });
    expect(layout.activeBreakpoint).toBe('wide');
    expect(root.dataset.breakpoint).toBe('wide');
    expect(events).toHaveLength(1);
  });

  it('keeps the previous table when a new one is invalid', () => {
    setup({ width: 600 });
    layout = new WarCalendarLayout(calendar as WarCalendar);
    layout.attach();
    expect(() =>
      layout?.setOptions({
        breakpoints: [
          { name: 'a', minWidth: 0 },
          { name: 'a', minWidth: 5 },
        ],
      }),
    ).toThrow(/duplicate/);
    expect(layout.breakpoints).toBe(DEFAULT_BREAKPOINTS);
    expect(layout.activeBreakpoint).toBe('sm');
  });

  it('does not move focus', () => {
    const state = { width: 600 };
    setup(state);
    const button = document.createElement('button');
    host.append(button);
    button.focus();
    layout = new WarCalendarLayout(calendar as WarCalendar);
    layout.attach();
    state.width = 1200;
    layout.refresh();
    expect(document.activeElement).toBe(button);
  });

  it('removes class, attribute and styles on detach', () => {
    const root = setup({ width: 600 });
    layout = new WarCalendarLayout(calendar as WarCalendar, { minWidth: 320 });
    layout.attach();
    layout.detach();
    expect(root.className).toBe('war-calendar');
    expect(root.hasAttribute('data-breakpoint')).toBe(false);
    expect(root.style.getPropertyValue('min-inline-size')).toBe('');
    expect(layout.activeBreakpoint).toBeUndefined();
  });
});