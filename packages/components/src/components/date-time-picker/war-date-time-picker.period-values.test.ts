import { afterEach, describe, expect, it } from 'vitest';
import { create } from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

/** The value a picker gives back for the one it is given. */
async function read(props: Record<string, unknown>): Promise<unknown> {
  const el = await create(props);
  return el.getValue();
}

const march5 = new Date(2024, 2, 1);

describe('value-format="month" and "year"', () => {
  it.each([
    ['month', 'month', '2024-03', '2024-03'],
    ['month', 'month', '2024-03-15', '2024-03'],
    ['month', 'month:iso', '2024-03', '2024-03-01'],
    ['month', 'month:dd/MM/yyyy', '01/03/2024', '01/03/2024'],
    ['month', 'month:date', '2024-03', march5],
    ['month', 'month:timestamp', march5.getTime(), march5.getTime()],
    ['year', 'year', '2051', '2051'],
    ['year', 'year', 2051, '2051'],
    ['year', 'year:date', '2024', new Date(2024, 0, 1)],
  ])('%s mode, %s reads %o', async (mode, valueFormat, value, out) => {
    expect(await read({ mode, valueFormat, value })).toEqual(out);
  });

  it.each(['month', 'year'])('reads junk as nothing (%s)', async (mode) => {
    const value = '2024-13';
    expect(await read({ mode, valueFormat: mode, value })).toBeNull();
  });

  it.each([
    ['month', 'year'],
    ['quarter', 'month'],
    ['year', 'YYYY'],
  ])(
    'keeps the value of 2.0.0 in %s mode with %s',
    async (mode, valueFormat) => {
      const value = '2024-04-01';
      const before = await read({ mode, value });
      expect(String(before)).toContain(value);
      expect(await read({ mode, valueFormat, value })).toEqual(before);
    },
  );
});

describe('value-format="quarter"', () => {
  const quarter = (name: string, start: string, end: string) => ({
    quarter: name,
    start,
    end,
  });
  const q2 = quarter('2024-Q2', '2024-04-01', '2024-06-30');

  it.each(['2024-Q2', '2024-05-20', q2, { quarter: '2024-Q2' }])(
    'reads %o',
    async (value) => {
      const props = { mode: 'quarter', valueFormat: 'quarter', value };
      expect(await read(props)).toEqual(q2);
    },
  );

  it('writes start and end in the format after the colon', async () => {
    const el = await create({
      mode: 'quarter',
      valueFormat: 'quarter:dd/MM/yyyy',
      value: '2024-Q4',
    });
    expect(el.getValue()).toEqual(
      quarter('2024-Q4', '01/10/2024', '31/12/2024'),
    );
  });

  it.each([
    ['start-year', '2024-Q1', '2024-04-01', '2024-06-30'],
    ['start-year', '2024-Q4', '2025-01-01', '2025-03-31'],
    ['end-year', '2025-Q1', '2024-04-01', '2024-06-30'],
    ['end-year', '2025-Q4', '2025-01-01', '2025-03-31'],
  ])('names a fiscal quarter by %s: %s', async (label, name, start, end) => {
    const props = {
      mode: 'quarter',
      valueFormat: 'quarter',
      fiscalYearStartMonth: 4,
      fiscalYearLabel: label,
    };
    const want = quarter(name, start, end);
    expect(await read({ ...props, value: name })).toEqual(want);
    expect(await read({ ...props, value: start })).toEqual(want);
  });
});

describe('a period picked on the grid', () => {
  it.each(['month', 'quarter', 'year'])(
    'is written as text (%s)',
    async (mode) => {
      const el = await create({ mode, valueFormat: mode, display: 'inline' });
      const root = el.shadowRoot ?? el;
      root.querySelector<HTMLElement>('[data-cell]:not([disabled])')!.click();
      await el.updateComplete;
      expect(JSON.stringify(el.getValue())).toMatch(/"(quarter":")?\d{4}/);
    },
  );
});

describe('value-format="week:date" and "week:timestamp"', () => {
  const monday = new Date(2024, 11, 30);
  const sunday = new Date(2025, 0, 5);

  it('writes start and end as they are named', async () => {
    const props = { mode: 'week', value: '2025-W01' };
    expect(await read({ ...props, valueFormat: 'week:date' })).toEqual({
      week: '2025-W01',
      start: monday,
      end: sunday,
    });
    expect(await read({ ...props, valueFormat: 'week:timestamp' })).toEqual({
      week: '2025-W01',
      start: monday.getTime(),
      end: sunday.getTime(),
    });
  });

  it.each([
    ['week:date', { start: monday }],
    ['week:date', monday],
    ['week:timestamp', { start: monday.getTime() }],
  ])('reads them back (%s %o)', async (valueFormat, value) => {
    const out = await read({ mode: 'week', valueFormat, value });
    expect(out).toMatchObject({ week: '2025-W01' });
  });
});

describe('week selection boundaries', () => {
  it.each([
    [1, '2024-03-11', '2024-03-17'],
    [0, '2024-03-10', '2024-03-16'],
    [6, '2024-03-09', '2024-03-15'],
  ])('follow first-day-of-week %i', async (firstDayOfWeek, start, end) => {
    const el = await create({
      mode: 'week',
      display: 'inline',
      firstDayOfWeek,
      value: '2024-03-13',
    });
    const root = el.shadowRoot ?? el;
    const days = [...root.querySelectorAll('[data-day][aria-selected="true"]')]
      .map((cell) => cell.getAttribute('data-day'))
      .sort();
    expect(days).toHaveLength(7);
    expect([days[0], days.at(-1)]).toEqual([start, end]);
  });
});
