import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);
const view = Date.UTC(2024, 2, 15);
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: view,
  ...extra,
});
const timed = (extra: Record<string, unknown> = {}) => ({
  mode: 'datetime',
  isoFormat: 'local',
  format: 'yyyy-MM-dd HH:mm',
  hourCycle: 'h23',
  defaultValue: '2024-03-15T10:00',
  now,
  ...extra,
});
const months: Record<string, number> = {};
const holidays = () => (m: { year: number; month: number }) => {
  months[`${m.year}-${m.month}`] = (months[`${m.year}-${m.month}`] ?? 0) + 1;
  return new Promise<readonly string[]>((resolve) =>
    setTimeout(() => {
      const mm = String(m.month).padStart(2, '0');
      resolve([`${m.year}-${mm}-12`]);
    }, 20),
  );
};
/** A tiny date type, standing in for a date library's object. */
const dayAdapter = {
  name: 'day-object',
  isValid: (v: unknown) =>
    !!v && typeof (v as { epochDay?: unknown }).epochDay === 'number',
  toInstant: (v: { epochDay: number }) => v.epochDay * 86400000,
  fromInstant: (ms: number) => ({ epochDay: Math.floor(ms / 86400000) }),
};
const printValue = (h: Harness) => {
  h.button('getValue()', () => {
    const v = h.el.getValue();
    h.log(
      v instanceof Date ? `Date ${v.toISOString()}` : JSON.stringify(v ?? null),
    );
  });
};

export const composeDemos: Record<string, Feature> = {
  'DATE-A22-F01': {
    title: 'Inline calendar mode',
    behaviour: 'The calendar is always visible; there is no popup to open.',
    props: { showInput: false, now },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A22-F03': {
    title: 'Inline range selection with hover preview',
    behaviour: 'Click a day and hover another: the days between are previewed.',
    props: range({ showInput: false }),
    setup: (h) => watch(h, ['range-change']),
  },
  'DATE-A22-F04': {
    title: 'Disabled and read-only inline calendar',
    behaviour: 'While read-only, clicking a day changes nothing.',
    props: { showInput: false, readonly: true, now },
    setup: (h) => {
      h.button('Make editable', () => {
        h.el.readonly = false;
      });
    },
  },
  'DATE-A22-F05': {
    title: 'Multi-month inline range',
    behaviour: 'Two months side by side for choosing a range.',
    props: range({ rangeMonths: 2, showInput: false }),
  },
  'DATE-A22-F07': {
    title: 'Inline date and time',
    behaviour: 'The day grid and the time columns are composed in one panel.',
    props: timed(),
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A22-F11': {
    title: 'Controlled visible month',
    behaviour: 'The host moves the panel by setting viewDate.',
    props: { viewDate: new Date(view), now },
    setup: (h) => {
      h.button('Show July', () => {
        h.el.viewDate = new Date(Date.UTC(2024, 6, 1));
      });
    },
  },
  'DATE-A22-F15': {
    title: 'Presets beside the calendar',
    behaviour: 'Preset buttons pick a day without using the grid.',
    props: { presets: ['today', 'tomorrow'], now },
    setup: (h) => watch(h, ['preset-select']),
  },
  'DATE-A22-F16': {
    title: 'Footer with today, clear and confirm actions',
    behaviour: 'The panel footer offers Today, Clear, Cancel and OK.',
    props: {
      showTodayButton: true,
      showClearButton: true,
      commitMode: 'confirm',
      now,
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A22-F20': {
    title: 'Unstyled mode and state attributes',
    behaviour:
      'unstyled drops the default look; days still expose data-selected and data-today for your own CSS.',
    props: { unstyled: true, now },
  },
  'DATE-A23-F01': {
    title: 'Native Date by default',
    behaviour: 'With valueType "date" and no adapter, getValue() is a Date.',
    props: {
      valueType: 'date',
      defaultValue: new Date(Date.UTC(2024, 2, 15)),
    },
    setup: printValue,
  },
  'DATE-A23-F07': {
    title: 'Value type round trip',
    behaviour: 'An epoch number goes in and an epoch number comes out.',
    props: { valueType: 'epoch', defaultValue: view },
    setup: printValue,
  },
  'DATE-A23-F15': {
    title: 'Invalid and null value handling',
    behaviour:
      'Setting a value that is not a date reports it as invalid; null empties the picker.',
    props: { defaultValue: undefined, value: '2024-03-15' },
    setup: (h) => {
      watch(h, ['invalid']);
      printValue(h);
      h.button('value = "nonsense"', () => {
        h.el.value = 'nonsense';
      });
      h.button('value = null', () => {
        h.el.value = null;
      });
    },
  },
  'DATE-A23-F16': {
    title: 'ISO serialization in forms',
    behaviour: 'Submit: the form sends the ISO date.',
    props: { name: 'date' },
    setup: (h) => void inForm(h),
  },
  'DATE-A23-F22': {
    title: 'Custom adapter contract',
    behaviour:
      'An adapter with name, isValid, toInstant and fromInstant makes the picker accept and return your own date objects.',
    props: {
      adapter: dayAdapter,
      valueType: 'adapter',
      emitAs: 'adapter',
      defaultValue: { epochDay: 19797 },
    },
    setup: printValue,
  },
  'DATE-A24-F10': {
    title: 'Async unavailable dates',
    behaviour:
      'Each month loads its unavailable days: the 12th is disabled once the request resolves.',
    props: { now, loadUnavailable: holidays() },
    script:
      'picker.loadUnavailable = async ({ year, month }) => fetchDays(year, month);',
  },
  'DATE-A24-F11': {
    title: 'Results are cached per month',
    behaviour:
      'Go to April and back: March is not requested again. reloadAvailability() asks anew.',
    props: { now },
    setup: (h) => {
      let calls = 0;
      h.el.loadUnavailable = async () => {
        calls += 1;
        h.log(`request ${calls}`);
        return [];
      };
      h.button('reloadAvailability()', () => h.el.reloadAvailability());
    },
  },
};
