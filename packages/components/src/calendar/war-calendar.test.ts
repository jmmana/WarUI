import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  WarCalendar.development = false;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const regionOrder = (root: Element) =>
  [...root.children].map((child) => (child as HTMLElement).dataset.region);

describe('CALE-A01-F01 minimal mount', () => {
  it('renders exactly one labelled root with the current date marked', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const roots = host.querySelectorAll('.war-calendar');
    expect(roots).toHaveLength(1);
    expect(roots[0]?.getAttribute('role')).toBe('region');
    expect(roots[0]?.getAttribute('aria-label')).toBe('Calendar');
    const current = host.querySelectorAll('[aria-current="date"]');
    expect(current).toHaveLength(1);
    expect((current[0] as HTMLElement).dataset.date).toBe('2024-02-29');
  });

  it('exposes resolved defaults matching the documented table', () => {
    calendar = new WarCalendar(host);
    expect(calendar.defaults).toMatchObject({
      label: 'Calendar',
      toolbarLabel: 'Calendar toolbar',
      headingLevel: 2,
      showHeader: true,
      showToolbar: true,
      showBody: true,
      showFooter: true,
      headerContent: null,
      toolbarContent: null,
      footerContent: null,
      renderRegion: null,
    });
  });

  it('does not duplicate DOM and warns once in development mode', () => {
    WarCalendar.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendar(host);
    calendar.mount();
    calendar.mount();
    expect(host.querySelectorAll('.war-calendar')).toHaveLength(1);
    expect(
      warn.mock.calls.filter(([message]) => /already mounted/.test(String(message))),
    ).toHaveLength(1);
  });

  it('does not warn outside development mode', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendar(host);
    calendar.mount();
    calendar.mount();
    expect(warn).not.toHaveBeenCalled();
  });

  it('keeps pre-existing children and removes only its own root on unmount', () => {
    host.append(document.createElement('p'));
    calendar = new WarCalendar(host);
    calendar.mount();
    expect(host.children).toHaveLength(2);
    calendar.unmount();
    expect(host.children).toHaveLength(1);
    expect(host.firstElementChild?.tagName).toBe('P');
  });

  it('mounts into a detached host', () => {
    const detached = document.createElement('div');
    calendar = new WarCalendar(detached);
    calendar.mount();
    expect(detached.querySelectorAll('.war-calendar')).toHaveLength(1);
  });

  it('resolves selectors and throws descriptive errors for invalid targets', () => {
    host.id = 'cal-host';
    calendar = new WarCalendar('#cal-host');
    expect(calendar.el).toBe(host);
    expect(() => new WarCalendar(null)).toThrow(/target element is required/);
    expect(() => new WarCalendar('#does-not-exist')).toThrow(/matched no element/);
    expect(() => new WarCalendar('<<')).toThrow(/not a valid selector/);
  });

  it('does not move focus on mount', () => {
    const before = document.activeElement;
    calendar = new WarCalendar(host);
    calendar.mount();
    expect(document.activeElement).toBe(before);
  });
});

describe('CALE-A01-F02 shell regions', () => {
  it('renders header, toolbar, body, footer in order with class and data-region', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const root = host.querySelector('.war-calendar') as HTMLElement;
    expect(regionOrder(root)).toEqual(['header', 'toolbar', 'body', 'footer']);
    for (const child of root.children) {
      const region = (child as HTMLElement).dataset.region;
      expect(child.classList.contains(`war-calendar__${region}`)).toBe(true);
    }
  });

  it('returns live elements from getRegionElement and null for unknown names', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    expect(calendar.getRegionElement('footer')).toBe(
      host.querySelector('.war-calendar__footer'),
    );
    expect(calendar.getRegionElement('sidebar')).toBeNull();
  });

  it('uses an h2 title by default and a configurable level', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    expect(calendar.getRegionElement('header')?.querySelector('h2')).not.toBeNull();
    calendar.setOptions({ headingLevel: 3 });
    calendar.flush();
    expect(calendar.getRegionElement('header')?.querySelector('h3')).not.toBeNull();
    expect(() => calendar?.setOptions({ headingLevel: 9 as 1 })).toThrow(RangeError);
  });

  it('labels the toolbar', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const toolbar = calendar.getRegionElement('toolbar');
    expect(toolbar?.getAttribute('role')).toBe('toolbar');
    expect(toolbar?.getAttribute('aria-label')).toBe('Calendar toolbar');
  });

  it('places injected content only in its region', () => {
    calendar = new WarCalendar(host, {
      footerContent: 'Legend',
      toolbarContent: 'Filters',
    });
    calendar.mount();
    expect(calendar.getRegionElement('footer')?.textContent).toBe('Legend');
    expect(calendar.getRegionElement('toolbar')?.textContent).toBe('Filters');
    expect(calendar.getRegionElement('header')?.textContent).not.toContain('Legend');
  });

  it('hides a region when renderRegion returns null', () => {
    calendar = new WarCalendar(host, {
      renderRegion: ({ region }) => (region === 'footer' ? null : undefined),
    });
    calendar.mount();
    expect(calendar.getRegionElement('footer')).toBeNull();
    expect(host.querySelector('.war-calendar__footer')).toBeNull();
  });

  it('replaces the header with custom markup via renderRegion', () => {
    calendar = new WarCalendar(host, {
      renderRegion: ({ region }) => (region === 'header' ? 'Custom' : undefined),
    });
    calendar.mount();
    expect(calendar.getRegionElement('header')?.textContent).toBe('Custom');
    expect(calendar.getRegionElement('body')?.querySelector('table')).not.toBeNull();
  });

  it('reports a throwing renderRegion and falls back to default content', () => {
    const boom = new Error('boom');
    calendar = new WarCalendar(host, {
      renderRegion: ({ region }) => {
        if (region === 'header') throw boom;
        return undefined;
      },
    });
    const errors: unknown[] = [];
    calendar.on('error', (detail) => errors.push(detail));
    calendar.mount();
    expect(errors).toEqual([{ region: 'header', error: boom }]);
    expect(calendar.getRegionElement('header')?.querySelector('h2')).not.toBeNull();
  });

  it('keeps injected content when other regions change', () => {
    const content = document.createElement('div');
    content.append(document.createElement('button'));
    calendar = new WarCalendar(host, { toolbarContent: content });
    calendar.mount();
    const toolbar = calendar.getRegionElement('toolbar');
    calendar.setOptions({ showFooter: false });
    calendar.flush();
    expect(calendar.getRegionElement('toolbar')).toBe(toolbar);
    expect(content.parentElement).toBe(toolbar);
  });

  it('moves focus with arrow keys while keeping controls in the tab order', () => {
    const content = document.createElement('div');
    const first = document.createElement('button');
    const second = document.createElement('button');
    content.append(first, second);
    calendar = new WarCalendar(host, { toolbarContent: content });
    calendar.mount();
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(second);
    second.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(first);
    expect(first.tabIndex).toBe(0);
    expect(second.tabIndex).toBe(0);
  });
});

describe('CALE-A01-F03 region visibility', () => {
  it('removes hidden regions from the DOM and restores them in order', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    calendar.setOptions({ showToolbar: false, showFooter: false });
    calendar.flush();
    const root = host.querySelector('.war-calendar') as HTMLElement;
    expect(regionOrder(root)).toEqual(['header', 'body']);
    calendar.setOptions({ showToolbar: true, showFooter: true });
    calendar.flush();
    expect(regionOrder(root)).toEqual(['header', 'toolbar', 'body', 'footer']);
  });

  it('keeps only the body when every optional region is hidden', () => {
    calendar = new WarCalendar(host, {
      showHeader: false,
      showToolbar: false,
      showFooter: false,
    });
    calendar.mount();
    const root = host.querySelector('.war-calendar') as HTMLElement;
    expect(regionOrder(root)).toEqual(['body']);
  });

  it('does not reset the date or view when toggling', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const grid = host.querySelector('table');
    vi.setSystemTime(new Date(2030, 5, 1));
    calendar.setOptions({ showHeader: false });
    calendar.flush();
    expect(host.querySelector('table')).toBe(grid);
    expect(host.querySelector('[aria-current="date"]')?.getAttribute('data-date')).toBe(
      '2024-02-29',
    );
  });

  it('refuses to hide the body and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendar(host);
    calendar.mount();
    calendar.setOptions({ showBody: false });
    calendar.flush();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(calendar.getRegionElement('body')).not.toBeNull();
  });

  it('batches rapid toggles into one layout pass and one event per net change', () => {
    calendar = new WarCalendar(host);
    calendar.mount();
    const events: unknown[] = [];
    calendar.on('regionvisibilitychange', (detail) => events.push(detail));
    const before = calendar.layoutPasses;
    calendar.setOptions({ showToolbar: false });
    calendar.setOptions({ showToolbar: true });
    calendar.setOptions({ showToolbar: false });
    calendar.setOptions({ showFooter: false });
    calendar.setOptions({ showFooter: true });
    calendar.flush();
    expect(calendar.layoutPasses).toBe(before + 1);
    expect(events).toEqual([{ region: 'toolbar', visible: false }]);
  });

  it('moves focus to the body and announces when the focused region is hidden', () => {
    const button = document.createElement('button');
    calendar = new WarCalendar(host, { toolbarContent: button });
    calendar.mount();
    button.focus();
    expect(document.activeElement).toBe(button);
    calendar.setOptions({ showToolbar: false });
    calendar.flush();
    const body = calendar.getRegionElement('body');
    // The first focusable element of the body is the grid's roving-tabindex cell.
    expect(document.activeElement).toBe(
      body?.querySelector('td[tabindex="0"]'),
    );
    expect(body?.querySelector('[aria-live="polite"]')?.textContent).toBe(
      'Toolbar region hidden',
    );
  });
});