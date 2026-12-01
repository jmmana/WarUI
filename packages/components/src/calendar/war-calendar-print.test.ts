import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';
import { createPrintLayout, type PrintMode } from './war-calendar-print.js';

const cleanups: Array<() => void> = [];

function setup(printMode?: PrintMode) {
  const host = document.createElement('div');
  host.style.cssText = 'height:200px;overflow:hidden';
  document.body.append(host);
  const calendar = new WarCalendar(host, {
    toolbarContent: document.createElement('button'),
  });
  calendar.mount();
  const scroller = document.createElement('div');
  scroller.style.cssText = 'height:50px;overflow:auto';
  calendar.getRegionElement('body')?.append(scroller);
  const layout = createPrintLayout(
    calendar,
    printMode === undefined ? {} : { printMode },
  );
  cleanups.push(() => {
    layout.dispose();
    calendar.unmount();
    host.remove();
  });
  return { host, calendar, scroller, layout };
}

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
  vi.restoreAllMocks();
});

describe('CALE-A01-F26 print layout shell', () => {
  it('leaves no scrollable overflow and hides the toolbar', () => {
    const { host, calendar, layout } = setup();
    expect(layout.enterPrintLayout()).toBe(true);
    expect(layout.active).toBe(true);
    const everything = [host, ...host.querySelectorAll<HTMLElement>('*')];
    for (const el of everything) {
      expect(getComputedStyle(el).overflow).not.toMatch(/auto|scroll/);
    }
    expect(host.style.height).toBe('auto');
    expect(calendar.getRegionElement('toolbar')?.style.display).toBe('none');
    expect(calendar.getRegionElement('body')?.parentElement?.hasAttribute('data-print-layout')).toBe(
      true,
    );
  });

  it('keeps the toolbar when hideToolbar is false', () => {
    const { calendar } = setup();
    const layout = createPrintLayout(calendar, { hideToolbar: false });
    layout.enterPrintLayout();
    expect(calendar.getRegionElement('toolbar')?.style.display).toBe('');
    layout.dispose();
  });

  it('restores markup, sizing and scroll position exactly', () => {
    const { host, scroller, layout } = setup();
    scroller.scrollTop = 40;
    const before = host.outerHTML;
    layout.enterPrintLayout();
    scroller.scrollTop = 0;
    expect(layout.exitPrintLayout()).toBe(true);
    expect(layout.active).toBe(false);
    expect(host.outerHTML).toBe(before);
    expect(scroller.scrollTop).toBe(40);
  });

  it('can toggle the toolbar while the layout is active', () => {
    const { calendar, layout } = setup();
    layout.enterPrintLayout();
    layout.setHideToolbar(false);
    expect(calendar.getRegionElement('toolbar')?.style.display).toBe('');
    expect(layout.active).toBe(true);
    layout.setHideToolbar(true);
    expect(calendar.getRegionElement('toolbar')?.style.display).toBe('none');
  });

  it('ignores enter twice, exit without enter and unmounted calendars', () => {
    const { layout } = setup();
    expect(layout.exitPrintLayout()).toBe(false);
    expect(layout.enterPrintLayout()).toBe(true);
    expect(layout.enterPrintLayout()).toBe(false);
    const host = document.createElement('div');
    const loose = createPrintLayout(new WarCalendar(host));
    expect(loose.enterPrintLayout()).toBe(false);
  });

  it('dispatches beforeprint and afterprint on the host', () => {
    const { host, layout } = setup();
    const seen: string[] = [];
    host.addEventListener('beforeprint', () => seen.push('before'));
    host.addEventListener('afterprint', () => seen.push('after'));
    layout.enterPrintLayout();
    layout.exitPrintLayout();
    expect(seen).toEqual(['before', 'after']);
  });

  it('follows the browser print events in auto mode', () => {
    const { layout } = setup('auto');
    window.dispatchEvent(new Event('beforeprint'));
    expect(layout.active).toBe(true);
    window.dispatchEvent(new Event('afterprint'));
    expect(layout.active).toBe(false);
  });

  it('does not end a manual preview on afterprint', () => {
    const { layout } = setup('auto');
    layout.enterPrintLayout();
    window.dispatchEvent(new Event('beforeprint'));
    window.dispatchEvent(new Event('afterprint'));
    expect(layout.active).toBe(true);
  });

  it('ignores browser print events in manual mode', () => {
    const { layout } = setup('manual');
    window.dispatchEvent(new Event('beforeprint'));
    expect(layout.active).toBe(false);
  });
});