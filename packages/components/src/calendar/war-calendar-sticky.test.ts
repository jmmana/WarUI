import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WarCalendarStickyHeader } from './war-calendar-sticky.js';

let body: HTMLElement;
let header: HTMLElement;
let sticky: WarCalendarStickyHeader | undefined;

function define(el: HTMLElement, property: string, value: number) {
  Object.defineProperty(el, property, {
    configurable: true,
    writable: true,
    value,
  });
}

function scrollTo(top: number) {
  define(body, 'scrollTop', top);
  body.dispatchEvent(new Event('scroll'));
}

beforeEach(() => {
  body = document.createElement('div');
  header = document.createElement('div');
  header.setAttribute('role', 'row');
  const cell = document.createElement('div');
  cell.setAttribute('role', 'columnheader');
  header.append(cell);
  body.append(header);
  document.body.append(body);
  define(header, 'offsetHeight', 48);
  define(body, 'scrollTop', 0);
});

afterEach(() => {
  sticky?.destroy();
  sticky = undefined;
  body.remove();
});

describe('CALE-A01-F12 sticky header', () => {
  it('pins the header at offset 0 inside the body scroller', () => {
    sticky = new WarCalendarStickyHeader(body, header);
    expect(header.style.position).toBe('sticky');
    expect(header.style.top).toMatch(/^0(px)?$/);
    expect(header.classList.contains(WarCalendarStickyHeader.stickyClassName)).toBe(true);
    expect(body.contains(header)).toBe(true);
    scrollTo(300);
    expect(header.style.top).toMatch(/^0(px)?$/);
  });

  it('applies the shadow class only when scrollTop is greater than 0', () => {
    sticky = new WarCalendarStickyHeader(body, header, { stickyHeaderShadow: true });
    const shadow = WarCalendarStickyHeader.shadowClassName;
    expect(header.classList.contains(shadow)).toBe(false);
    scrollTo(1);
    expect(header.classList.contains(shadow)).toBe(true);
    scrollTo(0);
    expect(header.classList.contains(shadow)).toBe(false);
  });

  it('never applies the shadow when stickyHeaderShadow is off', () => {
    sticky = new WarCalendarStickyHeader(body, header);
    scrollTo(200);
    expect(header.classList.contains(WarCalendarStickyHeader.shadowClassName)).toBe(false);
  });

  it('shows the shadow immediately when the body is already scrolled', () => {
    define(body, 'scrollTop', 120);
    sticky = new WarCalendarStickyHeader(body, header, { stickyHeaderShadow: true });
    expect(header.classList.contains(WarCalendarStickyHeader.shadowClassName)).toBe(true);
  });

  it('removes sticky behaviour when switched off and restores it when on', () => {
    sticky = new WarCalendarStickyHeader(body, header, { stickyHeaderShadow: true });
    scrollTo(50);
    sticky.setOptions({ stickyHeader: false });
    expect(header.style.position).toBe('');
    expect(header.classList.contains(WarCalendarStickyHeader.stickyClassName)).toBe(false);
    expect(header.classList.contains(WarCalendarStickyHeader.shadowClassName)).toBe(false);
    expect(body.style.getPropertyValue('--war-calendar-sticky-height')).toBe('');
    sticky.setOptions({ stickyHeader: true });
    expect(header.style.position).toBe('sticky');
    expect(header.classList.contains(WarCalendarStickyHeader.shadowClassName)).toBe(true);
  });

  it('reserves the header height as scroll padding so focus is not obscured', () => {
    sticky = new WarCalendarStickyHeader(body, header);
    expect(body.style.getPropertyValue('--war-calendar-sticky-height')).toBe('48px');
    define(header, 'offsetHeight', 72); // e.g. an all-day row was added
    sticky.update();
    expect(body.style.getPropertyValue('--war-calendar-sticky-height')).toBe('72px');
  });

  it('keeps header and body columns in one scroll container and keeps roles', () => {
    sticky = new WarCalendarStickyHeader(body, header);
    expect(header.parentElement).toBe(body);
    expect(header.getAttribute('role')).toBe('row');
    expect(header.firstElementChild?.getAttribute('role')).toBe('columnheader');
  });

  it('stops reacting after destroy and removes its styles', () => {
    sticky = new WarCalendarStickyHeader(body, header, { stickyHeaderShadow: true });
    sticky.destroy();
    scrollTo(100);
    expect(header.style.position).toBe('');
    expect(header.classList.contains(WarCalendarStickyHeader.shadowClassName)).toBe(false);
  });

  it('throws when the header is not inside the body', () => {
    const outside = document.createElement('div');
    expect(() => new WarCalendarStickyHeader(body, outside)).toThrow(/descendant/);
  });
});