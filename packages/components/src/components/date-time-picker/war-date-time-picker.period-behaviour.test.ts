import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  create,
  getCells,
  getEvents,
  handleClick,
} from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Picker = Awaited<ReturnType<typeof create>>;

const getArrow = (el: Picker, part: 'previous' | 'next') =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${part}]`)!;
const isOff = (el: Picker, part: 'previous' | 'next') =>
  getArrow(el, part).getAttribute('aria-disabled') === 'true';

describe('DATE-A05-F12 paging in the period views', () => {
  it.each([
    ['month', '2024-01-01', '2025-12-31', '2025-01-01', '2025-12-31'],
    ['year', '2020-01-01', '2039-12-31', '2030-01-01', '2039-12-31'],
    ['decade', '2000-01-01', '2199-12-31', '2100-01-01', '2199-12-31'],
  ])(
    '%s view stops at min and max',
    async (startView, min, max, start, end) => {
      const el = await create({ startView, min, max });
      const seen = getEvents(el, 'navigation');
      expect(isOff(el, 'previous')).toBe(true);
      expect(isOff(el, 'next')).toBe(false);
      getArrow(el, 'next').click();
      await el.updateComplete;
      expect(seen[0]).toMatchObject({
        view: startView,
        direction: 'next',
        start,
        end,
      });
      expect(isOff(el, 'next')).toBe(true);
      expect(isOff(el, 'previous')).toBe(false);
    },
  );

  it('keeps the quarter window on the fiscal year', async () => {
    const el = await create({ mode: 'quarter', fiscalYearStartMonth: 4 });
    const seen = getEvents(el, 'navigation');
    el.navigate('next');
    expect(seen[0]).toMatchObject({ start: '2024-04-01', end: '2025-03-31' });
  });
});

describe('DATE-A05-F11 maxView finer than minView', () => {
  it('uses minView for both', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await create({ minView: 'year', maxView: 'month' });
    expect(el.currentView).toBe('year');
    el.setView('decade');
    expect(el.currentView).toBe('year');
    warn.mockRestore();
  });
});

describe('DATE-A05-F05 drill-down', () => {
  it.each([
    ['2024-01-31', 1, '2024-02-29'],
    ['2024-05-15', 8, '2024-09-15'],
  ])('from %s into month %i stands on %s', async (day, month, at) => {
    const viewDate = Date.parse(`${day}T00:00:00Z`);
    const el = await create({ startView: 'month', viewDate });
    await handleClick(el, month);
    await vi.waitFor(() => expect(el.currentView).toBe('day'));
    const stop = getCells(el).find((cell) => cell.tabIndex === 0)!;
    expect(stop.getAttribute('data-day')).toBe(at);
    await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(stop));
    expect(el.value).toBeFalsy();
  });

  it('keeps the month and day from the year view', async () => {
    const viewDate = Date.parse('2024-05-15T00:00:00Z');
    const el = await create({ startView: 'year', viewDate });
    await handleClick(el, 8);
    await vi.waitFor(() => expect(el.currentView).toBe('month'));
    expect(el.activeDate.toISOString().slice(0, 10)).toBe('2027-05-15');
  });
});
