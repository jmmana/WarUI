import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 15, 20, 0);
const zoned = (extra: Record<string, unknown> = {}) => ({
  mode: 'datetime',
  isoFormat: 'offset',
  format: 'yyyy-MM-dd HH:mm',
  hourCycle: 'h23',
  now,
  ...extra,
});

export const zoneDemos: Record<string, Feature> = {
  'DATE-A13-F07': {
    title: 'Chinese lunar annotation',
    behaviour: 'Each day shows its lunar day number under the Gregorian one.',
    props: { secondaryCalendar: 'chinese', now },
  },
  'DATE-A13-F08': {
    title: 'Dual-calendar display',
    behaviour: 'Every day also shows its Islamic (Umm al-Qura) day.',
    props: { secondaryCalendar: 'islamic-umalqura', now },
  },
  'DATE-A13-F09': {
    title: 'Week start and weekend',
    behaviour:
      'The week starts on the day chosen with firstDayOfWeek (Monday, Saturday or Sunday); weekends are marked.',
    props: { locale: 'de-DE', highlightWeekends: true, now },
    setup: (h) => {
      for (const [label, day] of [
        ['Monday', 1],
        ['Saturday', 6],
        ['Sunday', 0],
      ] as const)
        h.button(label, () => {
          h.el.firstDayOfWeek = day;
        });
    },
  },
  'DATE-A13-F10': {
    title: 'Native numbering systems',
    behaviour: 'Day numbers and the header use Arabic-Indic digits.',
    props: { locale: 'ar-EG', numberingSystem: 'arab', now },
  },
  'DATE-A13-F14': {
    title: 'Date-only value is a stable calendar day',
    behaviour:
      'The display zone is Auckland, far ahead of UTC. Picking March 20 still yields exactly 2024-03-20, not a shifted day.',
    props: { defaultValue: undefined, timeZone: 'Pacific/Auckland', now },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A13-F15': {
    title: 'Value serialization and change payload',
    behaviour:
      'The same pick is reported as an ISO string; the log shows the change payload.',
    props: zoned({ timeZone: 'Europe/Madrid', defaultValue: undefined }),
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A13-F16': {
    title: 'IANA time zone support',
    behaviour: 'The wall time 10:30 in Tokyo carries the +09:00 offset.',
    props: zoned({
      timeZone: 'Asia/Tokyo',
      defaultValue: '2024-03-15T10:30+09:00',
    }),
  },
  'DATE-A13-F17': {
    title: 'Display zone versus stored instant',
    behaviour:
      'The stored instant is fixed; switching the display zone changes the wall time shown.',
    props: zoned({
      timeZone: 'UTC',
      defaultValue: '2024-03-15T10:30+00:00',
    }),
    setup: (h) => {
      h.button('Tokyo', () => {
        h.el.timeZone = 'Asia/Tokyo';
      });
      h.button('New York', () => {
        h.el.timeZone = 'America/New_York';
      });
    },
  },
  'DATE-A13-F18': {
    title: 'UTC mode',
    behaviour: 'Values are written with the Z suffix.',
    props: {
      mode: 'datetime',
      isoFormat: 'utc',
      timeZone: 'UTC',
      format: 'yyyy-MM-dd HH:mm',
      defaultValue: '2024-03-15T10:30:00Z',
      now,
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A13-F20': {
    title: 'DST overlap disambiguation',
    behaviour:
      'On 3 November 2024 01:30 happens twice in New York; overlap picks the earlier or the later one.',
    props: zoned({
      timeZone: 'America/New_York',
      defaultValue: undefined,
      overlap: 'earlier',
      viewDate: Date.UTC(2024, 10, 3, 12),
    }),
    setup: (h) => {
      h.button('later', () => {
        h.el.overlap = 'later';
      });
      h.button('earlier', () => {
        h.el.overlap = 'earlier';
      });
      watch(h, ['value-change']);
    },
  },
  'DATE-A13-F22': {
    title: 'Zone and offset indicator',
    behaviour: 'The text ends with the offset; the button shows the zone name.',
    props: zoned({
      timeZone: 'Asia/Tokyo',
      defaultValue: '2024-03-15T10:30+09:00',
      zoneDisplay: 'offset',
    }),
    setup: (h) => {
      h.button('name', () => {
        h.el.zoneDisplay = 'name';
      });
      h.button('offset', () => {
        h.el.zoneDisplay = 'offset';
      });
    },
  },
  'DATE-A13-F23': {
    title: 'Today resolved in the display zone',
    behaviour:
      'At 20:00 UTC it is already the 16th in Tokyo: the today marker moves with the zone.',
    props: { now, timeZone: 'UTC', viewDate: Date.UTC(2024, 2, 15) },
    setup: (h) => {
      h.button('Tokyo', () => {
        h.el.timeZone = 'Asia/Tokyo';
      });
    },
  },
};
