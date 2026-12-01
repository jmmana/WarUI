import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  WAR_CALENDAR_DENSITY_METRICS,
  WAR_CALENDAR_TOKENS,
  WarCalendarShell,
  inlineStartToScrollLeft,
  scrollLeftToInlineStart,
} from './war-calendar-shell.js';
import { WarCalendar } from './war-calendar.js';

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly observe = vi.fn();
  readonly disconnect = vi.fn();
  readonly callback: () => void;
  constructor(callback: () => void) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }
  trigger(): void {
    this.callback();
  }
}

function setVisible(el: HTMLElement, visible: boolean): void {
  const rect = {
    width: visible ? 320 : 0,
    height: visible ? 240 : 0,
  } as unknown as DOMRect;
  el.getBoundingClientRect = () => rect;
  el.getClientRects = () =>
    (visible ? [rect] : []) as unknown as DOMRectList;
}

function triggerObserver(): void {
  for (const observer of FakeResizeObserver.instances) observer.trigger();
}

let host: HTMLElement;
let shell: WarCalendarShell | undefined;

const rootOf = () => host.querySelector('.war-calendar') as HTMLElement;
const css = () =>
  host.querySelector('style[data-war-calendar-shell]')?.textContent ?? '';

beforeEach(() => {
  FakeResizeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  host = document.createElement('div');
  document.body.append(host);
  setVisible(host, true);
});

afterEach(() => {
  shell?.unmount();
  shell = undefined;
  document.body.replaceChildren();
  WarCalendar.development = false;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('CALE-A01-F22 theming and density', () => {
  it('decorates the root with the shell hook, density and stylesheet', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    const root = rootOf();
    expect(root.hasAttribute('data-war-shell')).toBe(true);
    expect(root.dataset.density).toBe('normal');
    expect(css()).not.toBe('');
  });

  it('references every documented custom property with a CSS fallback', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    for (const token of WAR_CALENDAR_TOKENS) {
      expect(css()).toContain(`var(${token.name},`);
    }
  });

  it('defines the per-density metrics in the stylesheet', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    for (const metrics of Object.values(WAR_CALENDAR_DENSITY_METRICS)) {
      expect(css()).toContain(metrics.rowHeight);
    }
    expect(css()).toContain('forced-colors: active');
    expect(css()).toContain('CanvasText');
  });

  it('keeps a 24px minimum control size in every density', () => {
    const token = WAR_CALENDAR_TOKENS.find(
      (entry) => entry.name === '--war-cal-control-min-size',
    );
    expect(token?.fallback).toBe('24px');
  });

  it('applies density changes immediately and batches them into one layout pass', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    const before = shell.layoutPasses;
    shell.setOptions({ density: 'compact' });
    expect(rootOf().dataset.density).toBe('compact');
    shell.setOptions({ density: 'comfortable' });
    shell.setOptions({ density: 'compact' });
    shell.flush();
    expect(shell.layoutPasses).toBe(before + 1);
    expect(rootOf().dataset.density).toBe('compact');
  });

  it('rejects an invalid density and keeps the previous state', () => {
    shell = new WarCalendarShell(host, { density: 'compact' });
    shell.mount();
    expect(() => shell?.setOptions({ density: 'huge' as 'compact' })).toThrow(
      RangeError,
    );
    expect(rootOf().dataset.density).toBe('compact');
    expect(shell.defaults.density).toBe('compact');
  });

  it('adds and replaces themeClass names on the root', () => {
    shell = new WarCalendarShell(host, { themeClass: 'brand dense' });
    shell.mount();
    expect(rootOf().classList.contains('brand')).toBe(true);
    expect(rootOf().classList.contains('dense')).toBe(true);
    shell.setOptions({ themeClass: 'other' });
    expect(rootOf().classList.contains('brand')).toBe(false);
    expect(rootOf().classList.contains('other')).toBe(true);
    expect(rootOf().classList.contains('war-calendar')).toBe(true);
  });

  it('removes the stylesheet and root on unmount and keeps existing children', () => {
    host.append(document.createElement('p'));
    shell = new WarCalendarShell(host);
    shell.mount();
    shell.unmount();
    expect(host.children).toHaveLength(1);
    expect(host.firstElementChild?.tagName).toBe('P');
  });

  it('exposes the resolved shell options through defaults', () => {
    shell = new WarCalendarShell(host);
    expect(shell.defaults).toMatchObject({
      density: 'normal',
      direction: 'auto',
      themeClass: '',
      deferLayoutWhenHidden: true,
      label: 'Calendar',
    });
  });
});

describe('CALE-A01-F23 layout direction', () => {
  it('uses only logical properties in the shell styles', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    expect(css()).not.toMatch(/\b(left|right)\b/i);
  });

  it('resolves auto to ltr without an ancestor dir and sets dir on the root', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    expect(shell.resolvedDirection).toBe('ltr');
    expect(rootOf().getAttribute('dir')).toBe('ltr');
  });

  it('applies an explicit direction regardless of the ancestor', () => {
    host.dir = 'ltr';
    shell = new WarCalendarShell(host, { direction: 'rtl' });
    shell.mount();
    expect(rootOf().getAttribute('dir')).toBe('rtl');
  });

  it('follows the closest ancestor dir attribute in auto mode', async () => {
    const wrapper = document.createElement('section');
    wrapper.dir = 'rtl';
    wrapper.append(host);
    document.body.append(wrapper);
    shell = new WarCalendarShell(host);
    shell.mount();
    expect(rootOf().getAttribute('dir')).toBe('rtl');
    wrapper.dir = 'ltr';
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(rootOf().getAttribute('dir')).toBe('ltr');
  });

  it('changes direction at runtime with one batched layout pass', () => {
    shell = new WarCalendarShell(host, { direction: 'ltr' });
    shell.mount();
    const before = shell.layoutPasses;
    shell.setOptions({ direction: 'rtl' });
    expect(rootOf().getAttribute('dir')).toBe('rtl');
    shell.flush();
    expect(shell.layoutPasses).toBe(before + 1);
  });

  it('rejects an invalid direction', () => {
    shell = new WarCalendarShell(host);
    expect(() => shell?.setOptions({ direction: 'up' as 'ltr' })).toThrow(
      RangeError,
    );
  });

  it('maps logical inline offsets to scrollLeft consistently', () => {
    expect(inlineStartToScrollLeft(40, 'ltr')).toBe(40);
    expect(inlineStartToScrollLeft(40, 'rtl')).toBe(-40);
    expect(inlineStartToScrollLeft(0, 'rtl')).toBe(0);
    expect(scrollLeftToInlineStart(-40, 'rtl')).toBe(40);
    expect(scrollLeftToInlineStart(40, 'ltr')).toBe(40);
    expect(scrollLeftToInlineStart(0, 'rtl')).toBe(0);
  });
});

describe('CALE-A01-F24 mounting in hidden containers', () => {
  it('mounts and fires firstpaint synchronously in a visible container', () => {
    shell = new WarCalendarShell(host);
    const events: string[] = [];
    shell.on('layoutdeferred', () => events.push('layoutdeferred'));
    shell.on('firstpaint', ({ deferred }) => events.push(`firstpaint:${deferred}`));
    shell.mount();
    expect(events).toEqual(['firstpaint:false']);
    expect(shell.mounted).toBe(true);
  });

  it('emits layoutdeferred and performs no layout for a hidden container', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    const events: unknown[] = [];
    shell.on('layoutdeferred', (detail) => events.push(detail));
    shell.on('firstpaint', (detail) => events.push(detail));
    shell.mount();
    expect(events).toEqual([{ reason: 'hidden' }]);
    expect(shell.deferred).toBe(true);
    expect(shell.mounted).toBe(false);
    expect(shell.layoutPasses).toBe(0);
    expect(host.querySelector('.war-calendar')).toBeNull();
  });

  it('stays deferred while the container is still hidden', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    shell.mount();
    triggerObserver();
    expect(shell.deferred).toBe(true);
    expect(shell.mounted).toBe(false);
  });

  it('lays out once, in order, when the container becomes visible', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host, { density: 'compact', direction: 'rtl' });
    const events: string[] = [];
    shell.on('layoutdeferred', () => events.push('layoutdeferred'));
    shell.on('firstpaint', ({ deferred }) => events.push(`firstpaint:${deferred}`));
    shell.mount();
    setVisible(host, true);
    triggerObserver();
    expect(events).toEqual(['layoutdeferred', 'firstpaint:true']);
    expect(shell.layoutPasses).toBe(1);
    expect(shell.deferred).toBe(false);
    expect(rootOf().dataset.density).toBe('compact');
    expect(rootOf().getAttribute('dir')).toBe('rtl');
    triggerObserver();
    expect(shell.layoutPasses).toBe(1);
    expect(events).toHaveLength(2);
  });

  it('does not steal focus when revealed', () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    shell.mount();
    setVisible(host, true);
    triggerObserver();
    expect(document.activeElement).toBe(outside);
  });

  it('does nothing if unmounted before the container is ever visible', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    const firstpaint = vi.fn();
    shell.on('firstpaint', firstpaint);
    shell.mount();
    const observer = FakeResizeObserver.instances[0];
    shell.unmount();
    expect(observer?.disconnect).toHaveBeenCalled();
    setVisible(host, true);
    triggerObserver();
    expect(firstpaint).not.toHaveBeenCalled();
    expect(shell.mounted).toBe(false);
    expect(shell.deferred).toBe(false);
    expect(shell.layoutPasses).toBe(0);
  });

  it('mounts immediately when deferLayoutWhenHidden is off', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host, { deferLayoutWhenHidden: false });
    const events: string[] = [];
    shell.on('layoutdeferred', () => events.push('layoutdeferred'));
    shell.on('firstpaint', ({ deferred }) => events.push(`firstpaint:${deferred}`));
    shell.mount();
    expect(events).toEqual(['firstpaint:false']);
    expect(shell.mounted).toBe(true);
  });

  it('reveals immediately if the option is turned off while deferred', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    shell.mount();
    shell.setOptions({ deferLayoutWhenHidden: false });
    expect(shell.mounted).toBe(true);
    expect(shell.deferred).toBe(false);
  });

  it('warns once in development mode when mount is repeated while deferred', () => {
    WarCalendar.development = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    shell.mount();
    shell.mount();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(FakeResizeObserver.instances).toHaveLength(1);
  });

  it('reveals a deferred calendar from updateSize once the container is visible', () => {
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    const firstpaint = vi.fn();
    shell.on('firstpaint', firstpaint);
    shell.mount();
    shell.updateSize();
    expect(firstpaint).not.toHaveBeenCalled();
    setVisible(host, true);
    shell.updateSize();
    expect(firstpaint).toHaveBeenCalledWith({ deferred: true });
    expect(shell.mounted).toBe(true);
  });

  it('performs exactly one layout pass when updateSize runs on a mounted calendar', () => {
    shell = new WarCalendarShell(host);
    shell.mount();
    const before = shell.layoutPasses;
    shell.updateSize();
    expect(shell.layoutPasses).toBe(before + 1);
  });

  it('polls for visibility when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    vi.useFakeTimers();
    setVisible(host, false);
    shell = new WarCalendarShell(host);
    shell.mount();
    vi.advanceTimersByTime(200);
    expect(shell.deferred).toBe(true);
    setVisible(host, true);
    vi.advanceTimersByTime(60);
    expect(shell.mounted).toBe(true);
    expect(shell.deferred).toBe(false);
  });

  it('still emits the inherited region events through on()', () => {
    shell = new WarCalendarShell(host);
    const events: unknown[] = [];
    shell.on('regionvisibilitychange', (detail) => events.push(detail));
    shell.mount();
    shell.setOptions({ showFooter: false });
    shell.flush();
    expect(events).toEqual([{ region: 'footer', visible: false }]);
  });
});