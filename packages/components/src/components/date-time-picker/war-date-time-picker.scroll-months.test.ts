import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function create(props: Record<string, unknown> = {}) {
  const picker = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(picker, {
    mode: 'date',
    display: 'inline',
    timeZone: 'UTC',
    value: '2024-03-15',
    scrollMode: true,
    ...props,
  });
  document.body.append(picker);
  const root = picker.shadowRoot!;
  // The panel is its own chunk: a busy machine needs longer than the default.
  await vi.waitFor(
    () => expect(root.querySelector('[data-cell]')).not.toBeNull(),
    { timeout: 10_000 },
  );
  const months = () =>
    [...root.querySelectorAll('.month')].map((month) =>
      month.querySelector('.month-title')!.textContent.trim(),
    );
  return { picker, root, months };
}

/** Months the list scrolls over: those drawn plus those the spacers stand for. */
const length = (root: ShadowRoot) =>
  [...root.querySelectorAll<HTMLElement>('.months > div:not(.month)')].reduce(
    (sum, spacer) => sum + parseFloat(spacer.style.height) / 288,
    root.querySelectorAll('.month').length,
  );
afterEach(() => document.body.replaceChildren());

describe('scroll mode month list in mode "date"', () => {
  it('keeps only the window in the DOM when virtualized', async () => {
    const { months } = await create({ scrollMonths: 24, virtualize: true });
    expect(months().length).toBeLessThan(6);
    expect(months()[0]).toBe('March 2024');
  });

  it('keeps every month of a short list without virtualize', async () => {
    const { months } = await create({ scrollMonths: 24 });
    expect(months()).toHaveLength(24);
  });

  it('starts at the min month and stops at the max month', async () => {
    const { months } = await create({ min: '2024-01-10', max: '2024-05-20' });
    expect(months()).toEqual([
      'January 2024',
      'February 2024',
      'March 2024',
      'April 2024',
      'May 2024',
    ]);
  });

  it('reaches the max month past the default length', async () => {
    const { root } = await create({ max: '2025-12-31' });
    // March 2024 to December 2025.
    expect(length(root)).toBe(22);
  });

  it('moves the start for a jump before it', async () => {
    const { picker, months } = await create();
    expect(picker.scrollToMonth('2023-11-05')).toBe(true);
    await vi.waitFor(() => expect(months()[0]).toBe('November 2023'));
  });

  it('adds months for a jump past the end', async () => {
    const { picker, root } = await create({ scrollMonths: 3 });
    picker.scrollToMonth('2024-09-01');
    // March to September.
    await vi.waitFor(() => expect(length(root)).toBe(7));
  });

  it('does not move past min for a jump', async () => {
    const { picker, months } = await create({ min: '2024-02-01' });
    picker.scrollToMonth('2020-01-01');
    await picker.updateComplete;
    expect(months()[0]).toBe('February 2024');
  });

  const birth = { value: '2026-03-15', min: '1900-01-01' };

  it('holds every month of a two century range', async () => {
    const { root, months } = await create({ ...birth, max: '2100-12-31' });
    expect(months()).toContain('March 2026');
    expect(length(root)).toBe(201 * 12);
    expect(months().length).toBeLessThan(6);
  });

  it('holds the selected month with a far min and no max', async () => {
    const { root, months } = await create(birth);
    expect(months()).toContain('March 2026');
    // 126 years and two months before it, then the default length.
    expect(length(root)).toBe(126 * 12 + 2 + 12);
  });

  it('draws only the window of a long range without virtualize', async () => {
    const { months } = await create({ min: '2000-01-01', max: '2030-12-31' });
    expect(months().length).toBeLessThan(6);
    expect(months()).toContain('March 2024');
  });

  it('leaves other modes as they were', async () => {
    const { months } = await create({
      mode: 'datetime',
      scrollMonths: 6,
      virtualize: true,
      min: '2024-01-01',
    });
    expect(months()).toHaveLength(6);
    expect(months()[0]).toBe('March 2024');
  });
});

describe('continuous mode', () => {
  it('has no paging arrows and names the scrollable list', async () => {
    const { root } = await create();
    expect(root.querySelector('[part=previous]')).toBeNull();
    expect(root.querySelector('[part=next]')).toBeNull();
    expect(root.querySelector('.months')!.getAttribute('aria-label')).toBe(
      'Calendar',
    );
  });

  it('keeps the arrows in other modes', async () => {
    const { root } = await create({ mode: 'datetime' });
    expect(root.querySelector('[part=previous]')).not.toBeNull();
  });

  it('refuses a day outside min and max', async () => {
    const { picker } = await create({ min: '2024-03-10', max: '2024-05-20' });
    expect(picker.scrollToMonth('2024-03-09')).toBe(false);
    expect(picker.scrollToMonth('2024-05-21')).toBe(false);
    expect(picker.scrollToMonth('2024-05-20')).toBe(true);
  });

  it('focuses the day when asked', async () => {
    const { picker, root } = await create({ scrollMonths: 24 });
    picker.scrollToMonth('2024-07-04', { focus: true });
    await vi.waitFor(() =>
      expect(root.activeElement?.getAttribute('data-day')).toBe('2024-07-04'),
    );
  });

  it('starts over when min or max change', async () => {
    const { picker, root } = await create({ min: '2024-01-01', max: '2024-05-31' });
    Object.assign(picker, { min: '2023-11-01', max: '2024-04-30' });
    await vi.waitFor(() => expect(length(root)).toBe(6));
    picker.min = undefined;
    picker.max = undefined;
    // Back to twelve months from the selected one.
    await vi.waitFor(() => expect(length(root)).toBe(12));
  });

  it('reports once for scrolls in quick succession', async () => {
    const { picker, root } = await create({ scrollMonths: 24 });
    const seen: unknown[] = [];
    picker.addEventListener('war-visible-range-change', (event) =>
      seen.push((event as CustomEvent).detail),
    );
    const list = root.querySelector('.months')!;
    vi.useFakeTimers();
    for (const month of [1, 3, 5]) {
      list.scrollTop = month * 288;
      list.dispatchEvent(new Event('scroll'));
      vi.advanceTimersByTime(100);
    }
    vi.advanceTimersByTime(100);
    vi.useRealTimers();
    expect(seen).toEqual([{ first: '2024-08-01', last: '2024-08-01' }]);
  });

  it('keeps the scrolled month when paging comes back', async () => {
    const { picker, root } = await create({ scrollMonths: 24 });
    const list = root.querySelector('.months')!;
    list.scrollTop = 5 * 288;
    list.dispatchEvent(new Event('scroll'));
    await picker.updateComplete;
    picker.scrollMode = false;
    await vi.waitFor(() =>
      expect(root.querySelector('[part=title]')!.textContent).toContain(
        'August 2024',
      ),
    );
  });
});

describe('a removed picker in scroll mode', () => {
  it('reports no visible range after removal', async () => {
    const { picker, root } = await create();
    const seen = vi.fn();
    picker.addEventListener('war-visible-range-change', seen);
    root.querySelector('.months')!.dispatchEvent(new Event('scroll'));
    picker.remove();
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(seen).not.toHaveBeenCalled();
  });
});
