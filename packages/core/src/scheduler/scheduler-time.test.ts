import { describe, expect, it } from 'vitest';
import {
  expandRecurrence,
  isSkippedWall,
  layoutDay,
  limitRow,
  layoutRow,
  listOccurrences,
  moveOccurrence,
  recurrenceStarts,
  refuseSpan,
  resizeOccurrence,
  stepDate,
  toDayKey,
  toOccurrence,
  visibleRange,
  writeTimes,
} from './index.js';
import type { WarSchedulerEvent } from './types.js';

const NY = 'America/New_York';
const wall = (text: string) => Date.parse(`${text}Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16);

const event = (more: Partial<WarSchedulerEvent>): WarSchedulerEvent => ({
  id: 'a',
  title: 'A',
  start: '2026-03-02T09:00',
  end: '2026-03-02T10:00',
  ...more,
});

const starts = (
  item: WarSchedulerEvent,
  zone: string,
  from: string,
  to: string,
) =>
  expandRecurrence(item, zone, wall(from), wall(to)).map((o) => iso(o.startMs));

describe('time zones and daylight saving', () => {
  it('keeps 09:00 weekly across the New York spring change (8 March 2026)', () => {
    const item = event({ timeZone: NY, recurrence: { frequency: 'weekly' } });
    expect(starts(item, 'UTC', '2026-03-01T00:00', '2026-03-16T00:00')).toEqual(
      ['2026-03-02T14:00', '2026-03-09T13:00'],
    );
  });

  it('keeps 09:00 daily across the Madrid autumn change (25 October 2026)', () => {
    const item = event({
      timeZone: 'Europe/Madrid',
      start: '2026-10-24T09:00',
      end: '2026-10-24T10:00',
      recurrence: { frequency: 'daily', count: 3 },
    });
    expect(starts(item, 'UTC', '2026-10-01T00:00', '2026-11-01T00:00')).toEqual(
      ['2026-10-24T07:00', '2026-10-25T08:00', '2026-10-26T08:00'],
    );
  });

  it('shows a Bogota appointment an hour later in New York winter time', () => {
    const item = event({
      timeZone: 'America/Bogota',
      recurrence: { frequency: 'weekly' },
    });
    const shown = expandRecurrence(
      item,
      NY,
      wall('2026-03-01T00:00'),
      wall('2026-03-16T00:00'),
    );
    expect(shown.map((o) => iso(o.startWall))).toEqual([
      '2026-03-02T09:00',
      '2026-03-09T10:00',
    ]);
  });

  it('moves a start inside the spring gap forward and marks skipped slots', () => {
    const one = toOccurrence(
      event({ start: '2026-03-08T02:30', end: '2026-03-08T04:00' }),
      NY,
    )!;
    expect(iso(one.startWall)).toBe('2026-03-08T03:30');
    expect(isSkippedWall(wall('2026-03-08T02:30'), NY)).toBe(true);
    expect(isSkippedWall(wall('2026-03-08T03:00'), NY)).toBe(false);
  });

  it('keeps a positive height for an event inside the repeated hour (1 November 2026)', () => {
    const one = toOccurrence(
      event({
        start: '2026-11-01T01:30:00-04:00',
        end: '2026-11-01T01:10:00-05:00',
      }),
      NY,
    )!;
    expect((one.endMs - one.startMs) / 60_000).toBe(40);
    expect((one.endWall - one.startWall) / 60_000).toBe(40);
  });

  it('keeps an all-day event one day long on the Sydney spring day (4 October 2026)', () => {
    const one = toOccurrence(
      event({ start: '2026-10-04', end: '2026-10-04', allDay: true }),
      'Australia/Sydney',
    )!;
    expect((one.endWall - one.startWall) / 3_600_000).toBe(24);
    expect((one.endMs - one.startMs) / 3_600_000).toBe(23);
  });

  it('moves by days keeping the wall time and the real length', () => {
    const one = toOccurrence(
      event({ start: '2026-03-07T09:00', end: '2026-03-07T10:00' }),
      NY,
    )!;
    const moved = moveOccurrence(one, { days: 1, minutes: 0 }, NY);
    expect(iso(moved.startWall)).toBe('2026-03-08T09:00');
    expect(moved.endMs - moved.startMs).toBe(3_600_000);
    expect(iso(moved.startMs)).toBe('2026-03-08T13:00');
  });

  it('resizes to a wall-clock end across the gap', () => {
    const one = toOccurrence(
      event({ start: '2026-03-08T01:00', end: '2026-03-08T01:30' }),
      NY,
    )!;
    const longer = resizeOccurrence(one, { days: 0, minutes: 120 }, NY, 30);
    expect(iso(longer.endWall)).toBe('2026-03-08T03:30');
    expect((longer.endMs - longer.startMs) / 60_000).toBe(90);
  });

  it('writes new times in the style the event used', () => {
    const at = Date.parse('2026-03-09T13:00Z');
    expect(
      writeTimes(event({ timeZone: NY }), at, at + 3_600_000, 'UTC'),
    ).toEqual({
      start: '2026-03-09T09:00:00',
      end: '2026-03-09T10:00:00',
    });
    expect(writeTimes(event({ start: at }), at, at, NY).start).toBe(
      '2026-03-09T13:00:00Z',
    );
  });
});

describe('recurrence', () => {
  const dates = (list: number[]) => list.map(toDayKey);
  const all = (rule: Parameters<typeof recurrenceStarts>[0], first: string) =>
    dates(
      recurrenceStarts(
        rule,
        wall(first),
        wall('2026-01-01T00:00'),
        wall('2026-07-01T00:00'),
      ),
    );

  it('counts excluded dates and stops at until', () => {
    expect(
      all(
        { frequency: 'daily', count: 3, exceptions: ['2026-03-03'] },
        '2026-03-02T09:00',
      ),
    ).toEqual(['2026-03-02', '2026-03-04']);
    expect(
      all(
        { frequency: 'daily', interval: 2, until: '2026-03-06' },
        '2026-03-02T09:00',
      ),
    ).toEqual(['2026-03-02', '2026-03-04', '2026-03-06']);
  });

  it('repeats on chosen week days from the start on', () => {
    expect(
      all(
        { frequency: 'weekly', weekDays: [1, 3], count: 4 },
        '2026-03-04T09:00',
      ),
    ).toEqual(['2026-03-04', '2026-03-09', '2026-03-11', '2026-03-16']);
  });

  it('skips months without the day', () => {
    expect(all({ frequency: 'monthly', count: 3 }, '2026-01-31T09:00')).toEqual(
      ['2026-01-31', '2026-03-31', '2026-05-31'],
    );
  });

  it('reaches a range years after the start', () => {
    const found = recurrenceStarts(
      { frequency: 'daily' },
      wall('2000-01-01T09:00'),
      wall('2090-01-01T00:00'),
      wall('2090-01-03T00:00'),
    );
    expect(dates(found)).toEqual(['2090-01-01', '2090-01-02']);
  });
});

describe('ranges and layout', () => {
  it('covers each view', () => {
    const date = wall('2026-03-04T00:00');
    const keys = (view: Parameters<typeof visibleRange>[0], firstDay: number) =>
      visibleRange(view, date, { firstDay }).days.map(toDayKey);
    expect(keys('week', 0)[0]).toBe('2026-03-01');
    expect(keys('week', 1)[0]).toBe('2026-03-02');
    expect(keys('work-week', 0)).toHaveLength(5);
    expect(keys('month', 1)[0]).toBe('2026-02-23');
    expect(keys('month', 1)).toHaveLength(42);
    expect(toDayKey(stepDate('month', wall('2026-01-31T00:00'), 1))).toBe(
      '2026-02-28',
    );
  });

  const timed = (id: string, from: string, to: string) =>
    event({ id, start: `2026-03-02T${from}`, end: `2026-03-02T${to}` });
  const day = wall('2026-03-02T00:00');
  const listed = (events: WarSchedulerEvent[]) =>
    listOccurrences(events, 'UTC', day, day + 86_400_000);

  it('puts overlapping events side by side', () => {
    const blocks = layoutDay(
      listed([
        timed('a', '09:00', '11:00'),
        timed('b', '10:00', '12:00'),
        timed('c', '11:00', '12:00'),
        timed('d', '13:00', '14:00'),
      ]),
      day,
    );
    expect(blocks.map((b) => [b.item.key, b.lane, b.lanes])).toEqual([
      ['a', 0, 2],
      ['b', 1, 2],
      ['c', 0, 2],
      ['d', 0, 1],
    ]);
  });

  it('counts the events a month cell hides', () => {
    const events = ['a', 'b', 'c', 'd'].map((id) =>
      timed(id, '09:00', '10:00'),
    );
    const { shown, more } = limitRow(layoutRow(listed(events), [day]), 1, 3);
    expect(shown).toHaveLength(2);
    expect(more).toEqual([2]);
  });

  it('refuses blocked times and hours outside the limits', () => {
    const rules = {
      minMinute: 480,
      maxMinute: 1080,
      blocked: [
        {
          from: wall('2026-03-02T12:00'),
          to: wall('2026-03-02T13:00'),
          resourceId: 'r1',
        },
      ],
      business: { days: [1], from: 540, to: 1020 },
    };
    const span = (from: string, to: string) => ({
      startWall: wall(`2026-03-02T${from}`),
      endWall: wall(`2026-03-02T${to}`),
      allDay: false,
    });
    expect(refuseSpan(span('12:30', '13:30'), rules, 'r1')).toBe('blocked');
    expect(refuseSpan(span('12:30', '13:30'), rules, 'r2')).toBeUndefined();
    expect(refuseSpan(span('07:00', '09:00'), rules)).toBe('hours');
    expect(refuseSpan(span('08:00', '09:00'), rules)).toBe('business');
  });
});
