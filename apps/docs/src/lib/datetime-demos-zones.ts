import { dateTimeZones as z } from '@warlockcode/warui';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const t0 = Date.UTC(2025, 2, 10, 14);
const NY = 'America/New_York';
const spring = Date.UTC(2024, 2, 10, 2, 30);
const fall = Date.UTC(2024, 10, 3, 1, 30);

const base = (extra: Record<string, unknown> = {}) => ({
  mode: 'datetime',
  valueType: 'iso',
  isoFormat: 'utc',
  format: 'yyyy-MM-dd HH:mm',
  hourCycle: 'h23',
  defaultValue: '2025-03-10T14:00:00Z',
  viewDate: t0,
  today: t0,
  now: () => t0,
  displayTimeZone: NY,
  ...extra,
});
const dst = (extra: Record<string, unknown> = {}) =>
  base({
    defaultValue: '2024-03-10T12:00:00Z',
    viewDate: spring,
    today: spring,
    ...extra,
  });

const EVENTS = [
  'value-change',
  'display-time-zone-change',
  'dst-resolved',
  'invalid-change',
  'invalid-time-zone',
  'overlap-prompt',
  'provider-error',
  'announce',
];
const watch = (h: Harness, names: readonly string[] = EVENTS) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) =>
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`),
    );
};
/** A note that recomputes after every zone-related event. */
const live = (h: Harness, label: string, text: () => string) => {
  const p = h.note(label, text());
  const update = () => {
    p.textContent = `${label}: ${text()}`;
    void h.el.updateComplete.then(() => {
      p.textContent = `${label}: ${text()}`;
    });
  };
  for (const name of EVENTS) h.el.addEventListener(`war-${name}`, update);
  return update;
};
const zones = (h: Harness, ids: readonly string[]) => {
  for (const id of ids)
    h.button(id, () => {
      h.el.displayTimeZone = id;
    });
};
const raw = (el: WarDateTimePicker) => String(el.getValue());
const wall = (y: number, m: number, d: number, hh: number, mm: number) =>
  Date.UTC(y, m - 1, d, hh, mm);

export const zoneDemos: Record<string, Feature> = {
  'DATE-A12-F01': {
    title: 'Display time zone independent of the host',
    behaviour:
      'The same instant is shown in the chosen zone; changing the zone re-renders without a value-change.',
    props: base(),
    setup: (h) => {
      zones(h, [
        'UTC',
        NY,
        'Europe/Berlin',
        'Asia/Kolkata',
        'Australia/Lord_Howe',
      ]);
      live(h, 'Raw value', () => raw(h.el));
      live(h, 'Resolved zone', () => h.el.resolvedDisplayTimeZone);
      h.el.addEventListener('war-value-change', () =>
        h.log('value-change fired'),
      );
    },
  },
  'DATE-A12-F02': {
    title: 'Value zone separate from display zone',
    behaviour:
      'Picking 09:00 in Tokyo emits a value written in London time with London offset.',
    props: base({
      displayTimeZone: 'Asia/Tokyo',
      valueTimeZone: 'Europe/London',
      valueMode: 'offset',
      defaultValue: undefined,
    }),
    setup: (h) => {
      h.button('Pick 09:00 Tokyo', () =>
        h.el.pickWallTime(wall(2025, 6, 2, 9, 0)),
      );
      watch(h, ['value-change']);
      live(h, 'Same instant', () => {
        const v = h.el.getValue();
        const ms = v instanceof Date ? v.getTime() : Date.parse(String(v));
        return Number.isNaN(ms)
          ? 'none'
          : `${z.expressInstant(ms, { mode: 'offset', valueZone: 'Asia/Tokyo' })} = ${z.expressInstant(ms, { mode: 'offset', valueZone: 'Europe/London' })}`;
      });
    },
  },
  'DATE-A12-F03': {
    title: 'UTC value mode',
    behaviour:
      'Every emitted value ends in Z; inbound offsets display identically to their UTC equal.',
    props: base({
      displayTimeZone: 'Europe/Berlin',
      valueMode: 'utc',
      defaultValue: '2025-07-01T10:00:00+02:00',
    }),
    setup: (h) => {
      watch(h, ['value-change']);
      h.button('Pick 11:30 Berlin', () =>
        h.el.pickWallTime(wall(2025, 7, 1, 11, 30)),
      );
      live(h, 'Parsed inbound', () =>
        String(
          z.parseZonedValue('2025-07-01T10:00:00+02:00')?.instant ===
            Date.UTC(2025, 6, 1, 8),
        ),
      );
    },
  },
  'DATE-A12-F04': {
    title: 'Offset-preserving value mode',
    behaviour:
      'The inbound -05:00 is kept after edits; the readout shows the preserved offset.',
    props: base({
      displayTimeZone: 'Europe/Paris',
      valueMode: 'offset',
      defaultValue: '2025-05-04T18:20:00-05:00',
    }),
    setup: (h) => {
      watch(h, ['value-change']);
      h.button('Pick 12:00 Paris', () =>
        h.el.pickWallTime(wall(2025, 5, 4, 12, 0)),
      );
      live(h, 'preservedOffset', () => String(h.el.preservedOffset));
    },
  },
  'DATE-A12-F05': {
    title: 'IANA ids, aliases and validation',
    behaviour:
      'Asia/Calcutta resolves to Asia/Kolkata; Europe/Berlinn raises invalid-time-zone and falls back.',
    props: base({ displayTimeZone: 'Asia/Calcutta' }),
    setup: (h) => {
      watch(h);
      zones(h, ['Asia/Calcutta', 'Europe/Berlinn', 'US/Pacific']);
      h.button('Fallback: local', () => {
        h.el.timeZoneFallback = 'local';
      });
      h.button('Fallback: UTC', () => {
        h.el.timeZoneFallback = 'UTC';
      });
      live(h, 'Resolved', () => h.el.resolvedDisplayTimeZone);
    },
  },
  'DATE-A12-F06': {
    title: 'Offset label next to the input',
    behaviour:
      'The label shows the zone offset at the value instant, in the chosen format.',
    props: base({
      showOffsetLabel: true,
      offsetLabelFormat: 'short',
      displayTimeZone: 'Asia/Kolkata',
    }),
    setup: (h) => {
      for (const f of ['short', 'iso', 'gmt', 'long'] as const)
        h.button(f, () => {
          h.el.offsetLabelFormat = f;
        });
      zones(h, ['Asia/Kathmandu', 'Australia/Lord_Howe', NY]);
    },
  },
  'DATE-A12-F07': {
    title: 'Optional zone selector',
    behaviour:
      'Choosing a zone re-renders the value and emits display-time-zone-change.',
    props: base({ showZoneSelector: true, showOffsetLabel: true }),
    setup: (h) => watch(h, ['display-time-zone-change']),
  },
  'DATE-A12-F08': {
    title: 'Searchable, grouped zone list',
    behaviour:
      'Type in the search box to filter; switch between region and offset groups.',
    props: base({
      showZoneSelector: true,
      zoneSearch: true,
      zoneGroupBy: 'region',
      zoneChoices: z.commonZones,
    }),
    setup: (h) => {
      for (const g of ['region', 'offset', 'none'] as const)
        h.button(`Group by ${g}`, () => {
          h.el.zoneGroupBy = g;
        });
      h.button('Custom labels', () => {
        h.el.zoneLabelFormatter = (id, offset) => `${offset} - ${id}`;
      });
    },
  },
  'DATE-A12-F09': {
    title: 'Zone change policy: keep instant or wall time',
    behaviour:
      'Keep instant leaves the moment alone; keep wall time moves it so the clock reads the same.',
    props: base({
      displayTimeZone: 'UTC',
      showZoneSelector: true,
      zoneChangePolicy: 'keep-instant',
    }),
    setup: (h) => {
      h.button('Keep instant', () => {
        h.el.zoneChangePolicy = 'keep-instant';
      });
      h.button('Keep wall time', () => {
        h.el.zoneChangePolicy = 'keep-wall';
      });
      live(h, 'Instant', () => raw(h.el));
    },
  },
  'DATE-A12-F10': {
    title: 'Nonexistent times in the time list',
    behaviour:
      'The slot list of a spring-forward day marks the skipped hour as a gap.',
    props: dst(),
    setup: (h) => {
      const list = h.doc.createElement('ul');
      list.setAttribute('aria-label', 'Time slots');
      h.toolbar.append(list);
      const render = (day: number) => {
        list.replaceChildren(
          ...z.daySlots(day, NY, 60, { showGaps: true }).map((s) => {
            const li = h.doc.createElement('li');
            li.dataset.status = s.status;
            li.textContent =
              s.status === 'gap' ? `${s.label} (skipped)` : s.label;
            return li;
          }),
        );
      };
      render(spring);
      h.button('Spring day', () => render(spring));
      h.button('Fall day', () => render(fall));
      h.button('Normal day', () => render(Date.UTC(2024, 5, 1)));
    },
  },
  'DATE-A12-F11': {
    title: 'Gap resolution policy',
    behaviour:
      'Picking 02:30 on the spring-forward day moves forward, moves back, or is refused.',
    props: dst({ gapPolicy: 'forward', announceAdjustments: true }),
    setup: (h) => {
      watch(h);
      for (const p of ['forward', 'backward', 'reject'] as const)
        h.button(`Policy ${p}`, () => {
          h.el.gapPolicy = p;
        });
      h.button('Pick 02:30', () => h.el.pickWallTime(spring));
    },
  },
  'DATE-A12-F12': {
    title: 'Overlap resolution policy',
    behaviour:
      'Picking 01:30 on the fall-back day uses the earlier or later occurrence, or is refused.',
    props: dst({
      overlapPolicy: 'earlier',
      defaultValue: '2024-11-03T12:00:00Z',
      viewDate: fall,
    }),
    setup: (h) => {
      watch(h);
      for (const p of ['earlier', 'later', 'reject'] as const)
        h.button(`Policy ${p}`, () => {
          h.el.overlapPolicy = p;
        });
      h.button('Pick 01:30', () => h.el.pickWallTime(fall));
    },
  },
  'DATE-A12-F13': {
    title: 'Disambiguation prompt for repeated times',
    behaviour:
      'With the prompt policy, picking 01:30 asks which of the two it should be.',
    props: dst({
      overlapPolicy: 'prompt',
      defaultValue: '2024-11-03T12:00:00Z',
      viewDate: fall,
    }),
    setup: (h) => {
      watch(h);
      h.button('Pick 01:30', () => h.el.pickWallTime(fall));
      h.button('First (earlier)', () => h.el.chooseOverlap('earlier'));
      h.button('Second (later)', () => h.el.chooseOverlap('later'));
      live(h, 'Instant', () => raw(h.el));
    },
  },
  'DATE-A12-F14': {
    title: '23- and 25-hour days',
    behaviour:
      'Slot count and day length follow elapsed time: 23 on spring-forward, 25 on fall-back.',
    props: dst(),
    setup: (h) => {
      const out = h.note('Day', '');
      const show = (label: string, day: number, dup: boolean) => {
        const slots = z.daySlots(day, NY, 60, { showDuplicates: dup });
        out.textContent = `Day: ${label} - ${z.dayLengthHours(day, NY)} h, ${slots.length} hourly slots, repeated ${slots.filter((s) => s.status === 'overlap-second').length}`;
      };
      show('spring', spring, true);
      h.button('Spring day', () => show('spring', spring, true));
      h.button('Fall day', () => show('fall', fall, true));
      h.button('Fall day, hide repeats', () => show('fall', fall, false));
    },
  },
  'DATE-A12-F15': {
    title: 'Floating (zone-less) values',
    behaviour:
      'A floating value is a wall time; changing the zone does not change its text.',
    props: base({ valueMode: 'floating', defaultValue: '2025-03-10T09:00:00' }),
    setup: (h) => {
      zones(h, ['UTC', NY, 'Asia/Tokyo']);
      watch(h, ['value-change']);
      live(
        h,
        'Floating text',
        () =>
          z.toFloating('2025-03-10T09:00:00', h.el.resolvedDisplayTimeZone) ??
          '',
      );
    },
  },
  'DATE-A12-F16': {
    title: 'Converting floating and zoned values',
    behaviour:
      'toZoned resolves a floating time in a zone; toFloating drops the zone.',
    props: base(),
    setup: (h) => {
      const out = h.note('Result', '');
      h.button('toZoned 12:00 New York', () => {
        out.textContent = `Result: ${z.toZoned('2025-03-10T12:00', NY)?.value}`;
      });
      h.button('toZoned 02:30 on spring day', () => {
        const r = z.toZoned('2024-03-10T02:30', NY, { gap: 'forward' });
        out.textContent = `Result: ${r?.value} (${r?.resolved.status})`;
      });
      h.button('toFloating', () => {
        out.textContent = `Result: ${z.toFloating('2025-03-10T12:00:00-04:00', 'Asia/Tokyo')}`;
      });
    },
  },
  'DATE-A12-F17': {
    title: 'Zoned values with a zone annotation',
    behaviour:
      'Emits 2025-06-02T10:00:00+02:00[Europe/Paris]; a disagreeing offset follows the conflict policy.',
    props: base({
      valueMode: 'zoned',
      displayTimeZone: 'Europe/Paris',
      defaultValue: undefined,
    }),
    setup: (h) => {
      watch(h, ['value-change']);
      h.button('Pick 10:00', () => h.el.pickWallTime(wall(2025, 6, 2, 10, 0)));
      const out = h.note('Conflict', '');
      const text = '2025-07-01T10:00:00+05:00[Europe/Paris]';
      for (const p of ['offset', 'zone', 'reject'] as const)
        h.button(`Conflict: ${p}`, () => {
          const r = z.parseZonedValue(text, { offsetConflictPolicy: p });
          out.textContent = `Conflict: ${p} -> ${r?.instant === null ? 'rejected' : new Date(r?.instant ?? 0).toISOString()}`;
        });
    },
  },
  'DATE-A12-F18': {
    title: 'Lossless server round trip',
    behaviour:
      'An untouched value is emitted back exactly as received; an edit uses the value mode.',
    props: base({
      valueMode: 'offset',
      preserveInboundFormat: true,
      defaultValue: '2025-05-04T18:20:00.000-05:00',
    }),
    setup: (h) => {
      watch(h, ['value-change']);
      h.button('Re-pick same time', () =>
        h.el.pickWallTime(Date.UTC(2025, 4, 4, 19, 20)),
      );
      h.button('Pick 12:00', () =>
        h.el.pickWallTime(Date.UTC(2025, 4, 4, 12, 0)),
      );
      live(h, 'dirty', () => String(h.el.dirty));
    },
  },
  'DATE-A12-F19': {
    title: 'Bounds and disabled ranges as instants',
    behaviour:
      'A bound written with an offset compares as an instant, whatever zone the picker shows.',
    props: base(),
    setup: (h) => {
      const bounds = {
        min: '2025-03-10T08:00:00-04:00',
        max: '2025-03-10T20:00:00-04:00',
        disabledRanges: [
          {
            start: '2025-03-10T12:00:00-04:00',
            end: '2025-03-10T13:00:00-04:00',
          },
        ],
      };
      const out = h.note('Check', 'choose a time');
      for (const [label, w] of [
        ['08:30 New York', wall(2025, 3, 10, 8, 30)],
        ['07:00 New York', wall(2025, 3, 10, 7, 0)],
        ['12:30 New York', wall(2025, 3, 10, 12, 30)],
        ['21:00 New York', wall(2025, 3, 10, 21, 0)],
      ] as const)
        h.button(label, () => {
          const instant = z.resolveWall(w, NY).instant ?? 0;
          out.textContent = `Check: ${label} -> ${z.checkInstant(instant, bounds)}`;
        });
    },
  },
  'DATE-A12-F20': {
    title: 'Stepping across DST',
    behaviour:
      'Adding two hours from 00:30 on the fall-back day lands on different clock times by elapsed or wall arithmetic.',
    props: dst({ defaultValue: '2024-11-03T04:30:00Z', viewDate: fall }),
    setup: (h) => {
      const out = h.note('Result', '');
      const start = z.resolveWall(wall(2024, 11, 3, 0, 30), NY).instant ?? 0;
      for (const a of ['elapsed', 'wall'] as const)
        h.button(`+2 h ${a}`, () => {
          const next = z.stepInstant(start, 120, NY, a);
          h.el.setZoneInstant(next);
          out.textContent = `Result: ${a} -> ${z.expressInstant(next, { mode: 'floating', displayZone: NY }).slice(11, 16)}`;
        });
    },
  },
  'DATE-A12-F21': {
    title: 'Typed input with an offset or zone',
    behaviour:
      'Type "2025-06-02 09:00 +02:00" or "... EST"; it is converted to the display zone.',
    props: base({
      displayTimeZone: 'UTC',
      allowZoneInInput: true,
      defaultValue: undefined,
    }),
    setup: (h) => {
      watch(h, ['value-change']);
      h.button('Add JST', () => {
        h.el.abbreviationMap = { ...z.defaultAbbreviations, JST: 540 };
      });
    },
  },
  'DATE-A12-F22': {
    title: 'Pluggable time zone data provider',
    behaviour:
      'A provider supplies offsets for the label; a failing provider reports and falls back.',
    props: base({
      showOffsetLabel: true,
      offsetLabelFormat: 'iso',
      displayTimeZone: 'Asia/Tokyo',
    }),
    setup: (h) => {
      watch(h, ['provider-error']);
      h.el.timeZoneProvider = z.createRuleProvider(
        { 'Asia/Tokyo': () => 600 },
        'rules-1',
      );
      h.button('Newer rules', () => {
        h.el.timeZoneProvider = z.createRuleProvider(
          { 'Asia/Tokyo': () => 630 },
          'rules-2',
        );
      });
      h.button('Broken provider', () => {
        h.el.timeZoneProvider = z.createRuleProvider({}, 'broken');
      });
    },
  },
  'DATE-A12-F23': {
    title: 'Historical and future offsets',
    behaviour:
      'The offset label follows the rules of the shown year, with a rounding rule for second-level offsets.',
    props: base({
      showOffsetLabel: true,
      offsetLabelFormat: 'iso',
      displayTimeZone: 'Europe/Amsterdam',
    }),
    setup: (h) => {
      const out = h.note('Offsets', '');
      const years = [1850, 1930, 2025, 2040];
      const text = (r: 'round' | 'truncate' | 'seconds') =>
        years
          .map(
            (y) =>
              `${y}: ${z.offsetLabel(Date.UTC(y, 0, 1), 'Europe/Amsterdam', 'iso', r)}`,
          )
          .join(' | ');
      for (const r of ['round', 'truncate', 'seconds'] as const)
        h.button(r, () => {
          h.el.offsetLabelRounding = r;
          out.textContent = `Offsets: ${text(r)}`;
        });
      out.textContent = `Offsets: ${text('round')}`;
    },
  },
  'DATE-A12-F24': {
    title: 'Deterministic clock and zone for SSR and tests',
    behaviour:
      'A pinned clock and runtime zone give the same output on server and client.',
    props: base({ displayTimeZone: 'local' }),
    setup: (h) => {
      const clockA = z.createZoneClock({
        now: t0,
        runtimeTimeZone: 'Asia/Tokyo',
      });
      const out = h.note(
        'Pinned',
        `${clockA.runtimeTimeZone} at ${new Date(clockA.now()).toISOString()}`,
      );
      const strategy = h.note(
        'Hydration',
        z.hydrationZone('UTC', clockA.runtimeTimeZone),
      );
      h.button('Server zone', () => {
        strategy.textContent = `Hydration: ${z.hydrationZone('UTC', clockA.runtimeTimeZone, 'server')}`;
        h.el.displayTimeZone = 'UTC';
      });
      h.button('Client zone', () => {
        strategy.textContent = `Hydration: ${z.hydrationZone('UTC', clockA.runtimeTimeZone, 'client')}`;
        h.el.displayTimeZone = clockA.runtimeTimeZone;
      });
      out.dataset.pinned = '';
    },
  },
  'DATE-A12-F25': {
    title: 'Zone and DST event log',
    behaviour:
      'Zone changes, DST adjustments and invalid zones are recorded in order.',
    props: dst({ gapPolicy: 'forward' }),
    setup: (h) => {
      const log = z.createZoneLog(20);
      const names = [
        ['display-time-zone-change', 'displayTimeZoneChange'],
        ['dst-resolved', 'dstResolved'],
        ['invalid-change', 'invalidChange'],
        ['invalid-time-zone', 'invalidTimeZone'],
      ] as const;
      const out = h.note('Log', '(empty)');
      for (const [event, type] of names)
        h.el.addEventListener(`war-${event}`, (e) => {
          log.push(type, (e as CustomEvent).detail as Record<string, unknown>);
          out.textContent = `Log: ${log.entries.map((x) => x.type).join(' > ')}`;
        });
      zones(h, ['Asia/Tokyo', 'Nope/Zone']);
      h.button('Pick 02:30', () => h.el.pickWallTime(spring));
    },
  },
  'DATE-A12-F26': {
    title: 'Announcements of zone and DST adjustments',
    behaviour:
      'Adjustments are announced in a live region, terse or verbose, with replaceable messages.',
    props: dst({
      gapPolicy: 'forward',
      announce: true,
      announceAdjustments: true,
      announcementVerbosity: 'verbose',
    }),
    setup: (h) => {
      watch(h, ['announce']);
      for (const v of ['terse', 'verbose'] as const)
        h.button(v, () => {
          h.el.announcementVerbosity = v;
        });
      h.button('Custom message', () => {
        h.el.zoneMessages = { gapForward: 'Hop! {requested} became {time}.' };
      });
      h.button('Pick 02:30', () => h.el.pickWallTime(spring));
    },
  },
};
