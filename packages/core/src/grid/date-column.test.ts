import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createDateColumn } from './date-column.js';

it('keeps date-only values on their calendar day in every zone', () => {
  for (const timeZone of ['UTC', 'Asia/Tokyo', 'America/New_York']) {
    const c = createDateColumn({ type: 'date', timeZone, locale: 'en-US' });
    const d = c.getDisplay('2024-03-10');
    expect(d.kind).toBe('calendar');
    expect(d.text).toContain('Mar 10, 2024');
    expect(d.machine).toBe('2024-03-10');
  }
});

it('shifts instants by zone but keeps the instant', () => {
  const utcCol = createDateColumn({ type: 'date', locale: 'en-US' });
  const tokyo = createDateColumn({
    type: 'date',
    timeZone: 'Asia/Tokyo',
    locale: 'en-US',
  });
  expect(utcCol.getDisplay('2024-03-09T23:45:00Z').text).toContain('Mar 9');
  expect(tokyo.getDisplay('2024-03-09T23:45:00Z').text).toContain('Mar 10');
  expect(tokyo.toInstant('2024-03-09T23:45:00Z')).toBe(
    utcCol.toInstant('2024-03-09T23:45:00Z'),
  );
  expect(utcCol.getDisplay('2024-03-09T23:45:00Z').machine).toBe(
    '2024-03-09T23:45:00.000Z',
  );
});

it('accepts Date, epoch and offset strings', () => {
  const c = createDateColumn();
  const ms = Date.UTC(2024, 0, 1, 12);
  expect(c.toInstant(new Date(ms))).toBe(ms);
  expect(c.toInstant(ms)).toBe(ms);
  expect(c.toInstant('2024-01-01T13:00:00+01:00')).toBe(ms);
  expect(c.toInstant('2024-01-01T12:00:00')).toBe(ms);
});

it('reads offset-less strings per inputFormat, including DST', () => {
  const local = createDateColumn({
    inputFormat: 'local',
    timeZone: 'America/New_York',
  });
  expect(local.toInstant('2024-11-03T12:00:00')).toBe(
    Date.UTC(2024, 10, 3, 17),
  );
  expect(local.toInstant('2024-07-01T12:00:00')).toBe(Date.UTC(2024, 6, 1, 16));
  const gap = local.toInstant('2024-03-10T02:30:00');
  expect(gap).toBeDefined();
  expect(
    gap === Date.UTC(2024, 2, 10, 7, 30) ||
      gap === Date.UTC(2024, 2, 10, 6, 30),
  ).toBe(true);
  expect(local.toInstant('2024-11-03T01:30:00')).toBe(
    Date.UTC(2024, 10, 3, 5, 30),
  );
});

it('renders invalid dates as a token and sorts them last', () => {
  const c = createDateColumn();
  expect(c.getDisplay('2024-02-30').text).toBe('Invalid date');
  expect(c.getDisplay('nope').kind).toBe('invalid');
  expect(c.getDisplay(null).kind).toBe('empty');
  const values = ['2024-05-01T00:00:00Z', 'bad', null, '2023-01-01T00:00:00Z'];
  expect(c.sort(values, (v) => v)).toEqual([
    '2023-01-01T00:00:00Z',
    '2024-05-01T00:00:00Z',
    'bad',
    null,
  ]);
  expect(c.sort(values, (v) => v, 'desc')[0]).toBe('2024-05-01T00:00:00Z');
  expect(c.sort(values, (v) => v, 'desc')[2]).toBe('bad');
});

it('handles years below 1000 and above 9999', () => {
  const c = createDateColumn({ type: 'date', locale: 'en-US' });
  expect(c.getDisplay('0999-06-15').text).toContain('999');
  expect(c.getDisplay('0999-06-15').machine).toBe('0999-06-15');
  expect(c.getDisplay('+012345-01-01').kind).toBe('calendar');
  expect(c.getDisplay(8.64e15 + 1).kind).toBe('invalid');
});

it('shows relative text with the absolute text as label and title', () => {
  const now = Date.UTC(2024, 5, 1, 12);
  let clock = now;
  const c = createDateColumn({
    relativeTime: true,
    locale: 'en-US',
    now: () => clock,
  });
  const d = c.getDisplay(now - 3 * 3_600_000);
  expect(d.text).toBe('3 hours ago');
  expect(d.title).toBe(d.label);
  expect(d.label).not.toBe(d.text);
  const el = document.createElement('td');
  document.body.append(el);
  c.renderCell(el, now - 3 * 3_600_000);
  expect(el.textContent).toBe('3 hours ago');
  expect(el.dataset.value).toBe(new Date(now - 3 * 3_600_000).toISOString());
  expect(el.getAttribute('aria-label')).toBe(d.label);
  clock = now + 3_600_000;
  c.refresh();
  expect(el.textContent).toBe('4 hours ago');
  c.dispose();
  el.remove();
});

it('validates options', () => {
  expect(() => createDateColumn({ timeZone: 'Nope/Zone' })).toThrow(
    GridConfigError,
  );
  expect(() => createDateColumn({ type: 'x' as unknown as 'date' })).toThrow(
    GridConfigError,
  );
  expect(() =>
    createDateColumn({ dateFormat: 'huge' as unknown as 'short' }),
  ).toThrow(GridConfigError);
});
