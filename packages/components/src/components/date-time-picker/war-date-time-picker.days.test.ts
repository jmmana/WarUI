import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  setup: (el: WarDateTimePicker) => void = () => undefined,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  el.value = new Date(Date.UTC(2021, 0, 15));
  setup(el);
  document.body.append(el);
  el.show();
  await el.updateComplete;
  return el;
}

const cells = (el: WarDateTimePicker): HTMLElement[] => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>('[role=gridcell]') ?? []),
];
const rows = (el: WarDateTimePicker): number =>
  el.shadowRoot?.querySelectorAll('[role=grid] .row:not(.head)').length ?? 0;

afterEach(() => {
  document.body.replaceChildren();
});

describe('day grid', () => {
  it('marks only the overridden today and keeps aria-current', async () => {
    const el = await create((e) => {
      e.today = new Date(Date.UTC(2021, 0, 20));
      e.showTodayIndicator = false;
    });
    const today = cells(el).filter((c) => c.getAttribute('aria-current'));
    expect(today).toHaveLength(1);
    expect(today[0]?.textContent.trim()).toBe('20');
    expect(today[0]?.hasAttribute('data-today')).toBe(false);
  });

  it('hides adjacent days as placeholders and honours fixedWeeks', async () => {
    const el = await create((e) => {
      e.showAdjacentDays = false;
    });
    expect(rows(el)).toBe(6);
    expect(
      cells(el).filter((c) => c.classList.contains('placeholder')).length,
    ).toBeGreaterThan(0);
    el.fixedWeeks = false;
    await el.updateComplete;
    expect(rows(el)).toBeLessThan(7);
  });

  it('rejects an invalid firstDayOfWeek and applies a valid one', async () => {
    const el = await create((e) => {
      e.firstDayOfWeek = 0;
    });
    const first = el.shadowRoot?.querySelector('[role=columnheader]');
    expect(first?.getAttribute('abbr')).toBe('Sunday');
    el.firstDayOfWeek = 9;
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[role=columnheader]')?.getAttribute('abbr'),
    ).toBe('Monday');
  });

  it('shows ISO week 53 for January 2021', async () => {
    const el = await create((e) => {
      e.showWeekNumbers = true;
      e.weekNumberMode = 'iso';
    });
    const first = el.shadowRoot?.querySelector('[data-week-number]');
    expect(first?.textContent.trim()).toBe('53');
  });

  it('emits week-number-click with the dates', async () => {
    const el = await create((e) => {
      e.showWeekNumbers = true;
      e.selectWeekOnWeekNumberClick = true;
    });
    let detail: { weekNumber: number; dates: Date[] } | undefined;
    el.addEventListener('war-week-number-click', (e) => {
      detail = (e as CustomEvent<typeof detail>).detail;
    });
    el.shadowRoot
      ?.querySelector<HTMLElement>('button[data-week-number]')
      ?.click();
    expect(detail?.weekNumber).toBe(53);
    expect(detail?.dates).toHaveLength(7);
  });

  it('fires day-click before value-change and selects adjacent days', async () => {
    const el = await create();
    const order: string[] = [];
    el.addEventListener('war-day-click', () => order.push('click'));
    el.addEventListener('war-value-change', () => order.push('change'));
    cells(el)
      .find((c) => c.hasAttribute('data-outside-month'))
      ?.click();
    expect(order).toEqual(['click', 'change']);
  });

  it('goToMonth does not change the selection', async () => {
    const el = await create();
    expect(el.goToMonth(2024, 2)).toBe(true);
    await el.updateComplete;
    expect(el.shadowRoot?.textContent).toContain('2024');
    expect(el.value).toEqual(new Date(Date.UTC(2021, 0, 15)));
  });
});

describe('day grid timers and views', () => {
  it('re-renders at midnight so today follows the date', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2021, 0, 15, 23, 59, 0)));
    const el = await create();
    const mark = () =>
      el.shadowRoot?.querySelector('[aria-current]')?.textContent.trim();
    expect(mark()).toBe('15');
    await vi.advanceTimersByTimeAsync(61_000);
    await el.updateComplete;
    expect(mark()).toBe('16');
    vi.useRealTimers();
  });

  it('viewDate moves the panel; navigate pages and emits', async () => {
    const el = await create();
    el.viewDate = new Date(Date.UTC(2023, 4, 10));
    await el.updateComplete;
    expect(el.activeDate.getUTCFullYear()).toBe(2023);
    const seen: string[] = [];
    el.addEventListener('war-navigation', (e) =>
      seen.push((e as CustomEvent<{ direction: string }>).detail.direction),
    );
    el.navigate('next');
    await el.updateComplete;
    expect(seen).toEqual(['next']);
    expect(el.activeDate.getUTCMonth()).toBe(5);
  });

  it('month mode honours monthValueAnchor end', async () => {
    const el = await create((e) => {
      e.mode = 'month';
      e.monthValueAnchor = 'end';
    });
    let got: unknown;
    el.addEventListener('war-value-change', (e) => {
      got = (e as CustomEvent<{ value: unknown }>).detail.value;
    });
    el.shadowRoot?.querySelectorAll<HTMLElement>('[data-cell]')[2]?.click();
    expect((got as Date).getUTCDate()).toBe(31);
  });
});
