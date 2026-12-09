import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const view = 1710460800000; // 2024-03-15
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: view,
  closeOnSelect: false,
  ...extra,
});
const picked = {
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
};
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};

export const rangeMoreDemos: Record<string, Feature> = {
  'DATE-A07-F01': {
    title: 'Separate start and end inputs',
    behaviour: 'Type each end into its own field; the calendar follows.',
    props: range({ ...picked, rangeInputs: true }),
  },
  'DATE-A07-F02': {
    title: 'Single-input range mode',
    behaviour: 'Type "2024-03-04 – 2024-03-08" and press Enter.',
    props: range(),
  },
  'DATE-A07-F03': {
    title: 'Click to select with hover preview',
    behaviour: 'Click a day, then hover: the days between are previewed.',
    props: range(),
  },
  'DATE-A07-F04': {
    title: 'Keyboard selection with focus preview',
    behaviour:
      'Press Enter on a day, move with the arrows to preview, Enter to finish.',
    props: range({ rangeSummary: true }),
  },
  'DATE-A07-F05': {
    title: 'Linked dual-month calendars',
    behaviour: 'Two months move together; a range can cross them.',
    props: range({ rangeMonths: 2 }),
  },
  'DATE-A07-F06': {
    title: 'Active end indicator and editing',
    behaviour: 'Press "End" below the calendar and click a day to move it.',
    props: range({ ...picked, showRangeEnds: true }),
  },
  'DATE-A07-F07': {
    title: 'Cancel and clear',
    behaviour:
      'Escape in the input drops a half-made range; Clear removes one.',
    props: range({ clearable: true }),
    setup: (h) => {
      h.button('Clear range', () => h.el.clearRange());
    },
  },
  'DATE-A07-F08': {
    title: 'Single-day ranges',
    behaviour:
      'Click the same day twice for a one-day range; the switch forbids it.',
    props: range(),
    setup: (h) => {
      h.button('Forbid same day', () => {
        h.el.noSameDay = !h.el.noSameDay;
      });
    },
  },
  'DATE-A07-F09': {
    title: 'Auto-swap of reversed picks',
    behaviour: 'Pick the 20th, then the 10th: the ends are swapped.',
    props: range(),
  },
  'DATE-A07-F10': {
    title: 'Reverse-order policy',
    behaviour: 'Choose swap, restart or reject, then pick an earlier end.',
    props: range({ reversePolicy: 'restart' }),
    setup: (h) => {
      for (const policy of ['swap', 'restart', 'reject'] as const)
        h.button(policy, () => {
          h.el.reversePolicy = policy;
          h.el.clearRange();
        });
    },
  },
  'DATE-A07-F11': {
    title: 'Typed end before start',
    behaviour:
      'Type "2024-03-20 – 2024-03-10": it is flagged instead of swapped.',
    props: range({ reversePolicy: 'reject' }),
  },
  'DATE-A07-F12': {
    title: 'Minimum range length',
    behaviour: 'A range under 3 days is refused with a message.',
    props: range({ minRangeLength: 3 }),
  },
  'DATE-A07-F13': {
    title: 'Maximum range length',
    behaviour: 'A range over 5 days is refused with a message.',
    props: range({ maxRangeLength: 5 }),
  },
  'DATE-A07-F14': {
    title: 'Live constraint feedback',
    behaviour: 'While hovering, the length and the 3 to 7 day rule update.',
    props: range({
      rangeSummary: true,
      minRangeLength: 3,
      maxRangeLength: 7,
    }),
    setup: (h) => {
      const note = h.note('Rule', 'pick 3 to 7 days');
      h.el.addEventListener('war-day-hover', (e) => {
        const start = h.el.rangeValue?.start;
        if (!start || h.el.rangeValue?.end) return;
        const wall = (e as CustomEvent<{ wall: number }>).detail.wall;
        const days = (wall - Date.parse(start)) / 86_400_000 + 1;
        note.textContent = `Rule: ${days} days is ${days >= 3 && days <= 7 ? 'allowed' : 'not allowed'}`;
      });
    },
  },
  'DATE-A07-F15': {
    title: 'Ranges over disabled dates',
    behaviour:
      'The 13th is disabled: a range over it is refused until allowed.',
    props: range({ disabledDates: ['2024-03-13'] }),
    setup: (h) => {
      h.button('Allow disabled inside', () => {
        h.el.allowDisabledInRange = !h.el.allowDisabledInRange;
      });
    },
  },
  'DATE-A07-F16': {
    title: 'Open-ended ranges',
    behaviour:
      'One click is a valid "from" range when open ranges are allowed.',
    props: range({ allowOpenRange: true, required: true }),
  },
  'DATE-A07-F17': {
    title: 'Distinct start and end times',
    behaviour: 'Pick two days, then set each time.',
    props: range({ ...picked, rangeTimes: true }),
    setup: (h) => {
      log(h, 'range-time-change');
      h.button('Read date-times', () => {
        h.log(JSON.stringify(h.el.getRangeDateTimes()));
      });
    },
  },
  'DATE-A07-F18': {
    title: 'Default times and inclusive end',
    behaviour:
      'Check-in 15:00 and check-out 11:00 are filled in; the end day counts.',
    props: range({
      ...picked,
      rangeTimes: true,
      rangeSummary: true,
      defaultStartTime: '15:00',
      defaultEndTime: '11:00',
    }),
  },
  'DATE-A07-F19': {
    title: 'Same day with an earlier end time',
    behaviour: 'On one day, set the end time before the start: it is invalid.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-11' },
      rangeTimes: true,
      defaultStartTime: '09:00',
      defaultEndTime: '17:00',
    }),
    setup: (h) => {
      log(h, 'range-invalid');
    },
  },
  'DATE-A07-F20': {
    title: 'Edit each end independently',
    behaviour:
      'Two months and two end buttons: change one end without the other.',
    props: range({ ...picked, rangeMonths: 2, showRangeEnds: true }),
  },
  'DATE-A07-F21': {
    title: 'Range event lifecycle',
    behaviour: 'Watch range-change and range-invalid as you pick and clear.',
    props: range({ maxRangeLength: 10 }),
    setup: (h) => {
      log(h, 'range-change', 'range-invalid');
      h.button('Clear', () => h.el.clearRange());
    },
  },
  'DATE-A07-F22': {
    title: 'Programmatic range API',
    behaviour: 'setRange() obeys the same rules as clicks.',
    props: range({ maxRangeLength: 10 }),
    setup: (h) => {
      h.button('Set first week', () => {
        h.el.setRange('2024-03-04', '2024-03-08');
      });
      h.button('Set too long', () => {
        h.log(`accepted: ${h.el.setRange('2024-03-01', '2024-03-30')}`);
      });
      h.button('Clear', () => h.el.clearRange());
    },
    script: "picker.setRange('2024-03-04', '2024-03-08');",
  },
  'DATE-A07-F23': {
    title: 'Form serialization',
    behaviour: 'Submit to see the two ends the form sends.',
    props: range(picked),
    setup: (h) => {
      inForm(h);
    },
  },
  'DATE-A07-F24': {
    title: 'Length summary and announcements',
    behaviour: 'A status line reads the number of days and nights.',
    props: range({ ...picked, rangeSummary: true }),
  },
  'DATE-A07-F25': {
    title: 'Custom range validator',
    behaviour: 'Ranges must start on a Monday.',
    props: range({
      rangeValidator: ({ start }: { start: string }) =>
        new Date(start).getUTCDay() === 1
          ? undefined
          : 'Start on a Monday, please.',
    }),
  },
  'DATE-A07-F26': {
    title: 'Length across a DST change',
    behaviour:
      'In New York, 9–11 March 2024 covers 3 calendar days but only 71 hours.',
    props: range({
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-11' },
      rangeSummary: true,
    }),
    setup: (h) => {
      const at = (day: string) => {
        const wall = Date.parse(`${day}T00:00Z`);
        const offset = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York',
          timeZoneName: 'longOffset',
        })
          .formatToParts(wall + 12 * 3_600_000)
          .find((p) => p.type === 'timeZoneName')!.value;
        return wall - Number(offset.slice(3, 6)) * 3_600_000;
      };
      const note = h.note('Elapsed in New York', '');
      const update = () => {
        const { start, end } = h.el.rangeValue ?? {};
        if (!start || !end) return;
        const next = new Date(Date.parse(end) + 86_400_000)
          .toISOString()
          .slice(0, 10);
        note.textContent = `Elapsed in New York: ${(at(next) - at(start)) / 3_600_000} hours`;
      };
      h.el.addEventListener('war-range-change', update);
      void h.el.updateComplete.then(update);
    },
  },
};
