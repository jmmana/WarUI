import { expect, test } from 'vitest';
import {
  checkComposition,
  createCalendar,
  createCalendarContext,
  createCalendarGrid,
  createPopoverComposition,
  createSegmentField,
  createTimePanel,
  dateSegmentOrder,
  formEntries,
} from './headless.js';

test('calendar state, selection and navigation', () => {
  const seen: Array<string | null> = [];
  const c = createCalendar({
    defaultValue: '2024-03-15',
    today: '2024-03-10',
    onValueChange: (v) => seen.push(v),
    maxDate: '2024-03-20',
    weekStart: 1,
  });
  expect(c.state.weeks[0]![0]!.iso).toBe('2024-02-26');
  expect(c.actions.select('2024-03-25')).toBe(false);
  expect(c.actions.select('2024-03-18')).toBe(true);
  expect(seen).toEqual(['2024-03-18']);
  c.actions.focus('2024-01-31');
  c.actions.next();
  expect(c.state.focused).toBe('2024-02-29');
  expect(
    createCalendar({ view: 'week', value: '2024-03-15', weekStart: 1 }).state
      .weeks,
  ).toHaveLength(1);
});
test('grid keyboard and aria', () => {
  const c = createCalendar({ defaultValue: '2024-03-15' });
  const g = createCalendarGrid(c, 'March');
  g.onKeyDown('ArrowRight');
  g.onKeyDown('ArrowDown');
  expect(c.state.focused).toBe('2024-03-23');
  expect(g.getCellProps(c.state.weeks[2]![0]!).tabIndex).toBe(-1);
  expect(g.onKeyDown('x')).toBe(false);
  g.onKeyDown('Enter');
  expect(c.state.value).toBe('2024-03-23');
});
test('segment field order, stepping and validity', () => {
  expect(dateSegmentOrder('en-US')).toEqual(['month', 'day', 'year']);
  const f = createSegmentField(['month', 'day', 'year'], {
    month: 2,
    day: 30,
    year: 2024,
  });
  expect(f.validationState).toBe('invalid');
  expect(f.setSegment('month', 13)).toBe(false);
  f.step('day', 1);
  expect(f.segments[1]!.value).toBe(31);
  f.setSegment('day', null);
  expect(f.validationState).toBe('incomplete');
});
test('time panel columns', () => {
  const p = createTimePanel({
    hourCycle: 12,
    minuteStep: 15,
    showSeconds: true,
    secondStep: 30,
    minTime: '09:00',
  });
  expect(p.columns.map((c) => c.kind)).toEqual([
    'hour',
    'minute',
    'second',
    'dayPeriod',
  ]);
  expect(p.columns[1]!.options).toEqual([0, 15, 30, 45]);
  expect(p.isTimeDisabled('08:30')).toBe(true);
});
test('forms, context, guards, popover', () => {
  expect(
    formEntries('d', { start: '2024-01-01', end: null }, { required: true })
      .entries,
  ).toEqual([['d-start', '2024-01-01']]);
  expect(formEntries('d', null, { required: true }).valid).toBe(false);
  const ctx = createCalendarContext(createCalendar());
  ctx.register('presets', {});
  expect(ctx.names).toEqual(['presets']);
  expect(
    checkComposition([
      {
        kind: 'cell',
        tabStops: 2,
        interactiveChildren: true,
        spreadProps: false,
      },
    ]).map((w) => w.code),
  ).toEqual([
    'missing-heading',
    'missing-label',
    'unspread-props',
    'multiple-tab-stops',
    'nested-interactive',
  ]);
  const pop = createPopoverComposition();
  pop.open();
  pop.select('2024-03-01');
  expect(pop.state).toMatchObject({ open: false, value: '2024-03-01' });
});
