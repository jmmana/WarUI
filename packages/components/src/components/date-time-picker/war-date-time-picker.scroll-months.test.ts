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
  await vi.waitFor(() =>
    expect(root.querySelector('[data-cell]')).not.toBeNull(),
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
