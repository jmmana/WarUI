import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import {
  WarCalendarSticky,
  type WarCalendarStickyOptions,
} from './war-calendar-sticky.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let sticky: WarCalendarSticky | undefined;
let wrapper: HTMLElement | undefined;

function height(element: HTMLElement, value: number): void {
  Object.defineProperty(element, 'offsetHeight', { configurable: true, value });
}

function create(options: WarCalendarStickyOptions = {}) {
  calendar = new WarCalendar(host);
  calendar.mount();
  const header = calendar.getRegionElement('header') as HTMLElement;
  const toolbar = calendar.getRegionElement('toolbar') as HTMLElement;
  const body = calendar.getRegionElement('body') as HTMLElement;
  const columns = document.createElement('div');
  columns.dataset.region = 'column-headers';
  body.append(columns);
  height(header, 40);
  height(toolbar, 30);
  height(columns, 20);
  sticky = new WarCalendarSticky(calendar, options);
  return { header, toolbar, columns };
}

const top = (element: HTMLElement): string => element.style.getPropertyValue('top');

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  sticky?.detach();
  sticky = undefined;
  calendar?.unmount();
  calendar = undefined;
  wrapper?.remove();
  wrapper = undefined;
  host.remove();
  vi.restoreAllMocks();
});

describe('CALE-A01-F13 sticky header with offset', () => {
  it('does nothing unless stickyHeader is enabled', () => {
    const { header } = create({ stickyOffset: 64 });
    sticky?.attach();
    expect(header.style.getPropertyValue('position')).toBe('');
  });

  it('pins regions at the offset and accumulates stacked offsets', () => {
    const { header, toolbar, columns } = create({ stickyHeader: true, stickyOffset: 64 });
    sticky?.attach();
    expect(header.style.getPropertyValue('position')).toBe('sticky');
    expect(top(header)).toBe('64px');
    expect(top(toolbar)).toBe('104px');
    expect(top(columns)).toBe('134px');
    expect(sticky?.combinedHeight).toBe(90);
    expect(Number(header.style.getPropertyValue('z-index'))).toBeGreaterThan(
      Number(toolbar.style.getPropertyValue('z-index')),
    );
  });

  it('keeps pinned regions inside the calendar root so they cannot pass its bottom edge', () => {
    const { header, toolbar } = create({ stickyHeader: true });
    sticky?.attach();
    const root = host.querySelector('.war-calendar');
    expect(header.parentElement).toBe(root);
    expect(toolbar.parentElement).toBe(root);
  });

  it('pins only the selected regions', () => {
    const { header, toolbar } = create({
      stickyHeader: true,
      stickyOffset: 10,
      stickyRegions: ['toolbar'],
    });
    sticky?.attach();
    expect(header.style.getPropertyValue('position')).toBe('');
    expect(top(toolbar)).toBe('10px');
  });

  it('accepts a number, a CSS length or a function and rejects invalid values', () => {
    const { header } = create({ stickyHeader: true });
    sticky?.attach();
    sticky?.setOptions({ stickyOffset: () => 10 });
    expect(top(header)).toBe('10px');
    sticky?.setOptions({ stickyOffset: '12px' });
    expect(top(header)).toBe('12px');
    sticky?.setOptions({ stickyOffset: '2em' });
    expect(top(header)).toBe('2em');
    expect(() => sticky?.setOptions({ stickyOffset: 'abc' })).toThrow(RangeError);
    expect(() => sticky?.setOptions({ stickyOffset: () => Number.NaN })).toThrow(TypeError);
  });

  it('re-evaluates the offset on refresh and on window resize', () => {
    let nav = 64;
    const { header } = create({ stickyHeader: true, stickyOffset: () => nav });
    sticky?.attach();
    expect(top(header)).toBe('64px');
    nav = 0;
    sticky?.refresh();
    expect(top(header)).toBe('0px');
    nav = 32;
    window.dispatchEvent(new Event('resize'));
    expect(top(header)).toBe('32px');
  });

  it('restores original inline styles on detach', () => {
    const { header } = create({ stickyHeader: true, stickyOffset: 64 });
    header.style.setProperty('top', '5px');
    sticky?.attach();
    sticky?.detach();
    expect(top(header)).toBe('5px');
    expect(header.style.getPropertyValue('position')).toBe('');
  });

  it('rejects an invalid stickyTarget', () => {
    create();
    expect(() => sticky?.setOptions({ stickyTarget: 'nope' as 'page' })).toThrow(TypeError);
  });

  it('detects and warns about an overflow-hidden ancestor', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    create({ stickyHeader: true });
    host.style.overflow = 'hidden';
    sticky?.attach();
    expect(sticky?.detectBreakingAncestor()).toBe(host);
    expect(warn).toHaveBeenCalledTimes(1);
    sticky?.refresh();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('reports no breaking ancestor for a clean page', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    create({ stickyHeader: true });
    sticky?.attach();
    expect(sticky?.detectBreakingAncestor()).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it('treats a named ancestor scroller as the target and flags it for the page', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    wrapper = document.createElement('div');
    wrapper.style.overflow = 'auto';
    document.body.append(wrapper);
    wrapper.append(host);
    create({ stickyHeader: true, stickyTarget: wrapper });
    sticky?.attach();
    expect(sticky?.detectBreakingAncestor()).toBeNull();
    sticky?.setOptions({ stickyTarget: 'page' });
    expect(sticky?.detectBreakingAncestor()).toBe(wrapper);
  });
});