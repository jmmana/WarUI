import {
  registerConstraintPreset,
  builtinConstraintPresets,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

let at = Date.UTC(2024, 2, 15, 10, 0);
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:00',
  display: 'inline',
  showInput: true,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail ?? null)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};
const toggle = (h: Harness, prop: string) =>
  h.button(`Toggle ${prop}`, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = !el[prop];
    h.log(`${prop} = ${String(el[prop])}`);
  });
const errors = (h: Harness) => {
  const note = h.note('Errors', '[]');
  const show = () => {
    void h.el.updateComplete.then(() => {
      note.textContent = `Errors: ${JSON.stringify(h.el.getErrors())}`;
    });
  };
  h.el.addEventListener('war-value-change', show);
  show();
};
const hours = (list: readonly number[]) => [...list];

export const timeDemos8: Record<string, Feature> = {
  'TIME-A05-F05': {
    title: 'Disabled hours via array',
    behaviour:
      'Hours 3 and 12 are disabled whatever the display format (12 PM, not 12 AM, in 12-hour mode); typing a time in a disabled hour is invalid.',
    props: time({ disabledHours: hours([3, 12]), inputMode: 'freeText' }),
    setup: (h) => {
      options(h, 'hourCycle', ['h23', 'h12']);
      h.button('disabledHours = [3, 12, 99] (99 warns)', () => {
        h.el.disabledHours = [3, 12, 99];
      });
      errors(h);
    },
  },
  'TIME-A05-F06': {
    title: 'Disabled minutes and seconds via arrays',
    behaviour:
      'With a 10-minute step the minute 30 stays in the list but is disabled in every hour. disabledSeconds only matters while seconds are shown.',
    props: time({
      minuteStep: 10,
      disabledMinutes: [30],
      disabledSeconds: [30],
      secondStep: 15,
    }),
    setup: (h) => {
      toggle(h, 'showSeconds');
      options(h, 'minuteStep', [5, 10, 15]);
    },
  },
  'TIME-A05-F09': {
    title: 'Business-hours presets',
    behaviour:
      'constraintPreset sets minTime, maxTime, step and lunch break; explicit options win field by field; registerConstraintPreset adds a named preset; an unknown name warns and applies nothing.',
    props: time({ constraintPreset: 'business', defaultValue: '10:00' }),
    setup: (h) => {
      registerConstraintPreset('night-shift', {
        minTime: '22:00',
        maxTime: '06:00',
        allowOvernight: true,
      });
      options(h, 'constraintPreset', [
        'none',
        'business',
        'extended',
        'retail',
        'night-shift',
        'unknown',
      ]);
      h.button('Override: maxTime = 15:00', () => {
        h.el.maxTime = '15:00';
      });
      h.button('Override: no lunch', () => {
        h.el.disabledTimes = [];
      });
      h.note('Built-in presets', JSON.stringify(builtinConstraintPresets()));
    },
  },
  'TIME-A05-F10': {
    title: 'Overnight ranges crossing midnight',
    behaviour:
      'With allowOvernight, minTime 22:00 and maxTime 06:00 enable hours 22 to 06. from-min starts the hour list at 22; turning allowOvernight off brings back the empty-window conflict.',
    props: time({
      allowOvernight: true,
      minTime: '22:00',
      maxTime: '06:00',
      overnightListOrder: 'clock',
      defaultValue: '23:30',
    }),
    setup: (h) => {
      toggle(h, 'allowOvernight');
      options(h, 'overnightListOrder', ['clock', 'from-min']);
      const note = h.note('Conflicts', '[]');
      h.button('Check conflicts', () => {
        note.textContent = `Conflicts: ${JSON.stringify(h.el.getConstraintConflicts())}`;
      });
    },
  },
  'TIME-A05-F13': {
    title: 'Custom synchronous validators with messages',
    behaviour:
      'Pick 17:00: the custom message appears. All failing validators are listed unless stopOnFirstError; custom validators only run once the built-in constraints pass.',
    props: time({
      defaultValue: '17:00',
      timeValidators: [
        (v: { hour: number; minute: number } | null) =>
          v && v.hour >= 16 && v.hour < 18 && v.minute === 0
            ? 'Not on the hour between 16:00 and 18:00'
            : null,
        (v: { hour: number } | null) =>
          v && v.hour % 2 === 1
            ? {
                key: 'odd-hour',
                message: (locale: string | undefined) =>
                  `Odd hours are not offered (${locale ?? 'default locale'})`,
              }
            : null,
      ],
    }),
    setup: (h) => {
      toggle(h, 'stopOnFirstError');
      h.button('maxTime = 12:00 (built-in wins)', () => {
        h.el.maxTime = '12:00';
      });
      errors(h);
    },
  },
  'TIME-A05-F14': {
    title: 'Async validators',
    behaviour:
      'A simulated server marks 10:30 and 14:30 as taken after 600 ms. While checking the field is aria-busy; quick changes cancel earlier checks; a failure is retryable and does not block.',
    props: time({
      defaultValue: '09:00',
      asyncDebounce: 150,
      submitWhilePending: 'allow',
    }),
    setup: (h) => {
      const taken = ['10:30', '14:30'];
      let latency = 600;
      let fail = false;
      h.el.asyncTimeValidator = (value, signal) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            if (fail) reject(new Error('network'));
            else
              resolve(
                taken.some((t) => value.startsWith(t))
                  ? 'Slot already booked'
                  : undefined,
              );
          }, latency);
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            h.log(`aborted check of ${value}`);
          });
        });
      log(h, 'validation-pending');
      h.button('Latency 600 ms / 100 ms', () => {
        latency = latency === 600 ? 100 : 600;
        h.log(`latency ${String(latency)} ms`);
      });
      h.button('Toggle simulated failure', () => {
        fail = !fail;
        h.log(`failure ${String(fail)}`);
      });
      options(h, 'asyncFailure', ['allow', 'block']);
      options(h, 'submitWhilePending', ['allow', 'block']);
    },
  },
  'TIME-A05-F19': {
    title: 'Linked start/end pickers with duration rules',
    behaviour:
      'The end picker follows the start: ends earlier than start plus the minimum, or later than start plus the maximum, are disabled and flagged on the end field. With auto-adjust the end moves with the start, keeping its duration.',
    props: time({
      linkedTo: 'time-demo-start',
      minDuration: '01:00',
      maxDuration: '10:00',
      defaultValue: '11:00',
      label: 'End',
    }),
    setup: (h) => {
      const start = h.doc.createElement('war-date-time-picker');
      Object.assign(start, {
        id: 'time-demo-start',
        mode: 'time',
        valueType: 'plain-time',
        hourCycle: 'h23',
        format: 'HH:mm',
        defaultValue: '09:00',
        display: 'inline',
        showInput: true,
        label: 'Start',
      });
      h.toolbar.before(start);
      h.el.requestUpdate();
      h.button('Start = 16:00', () => {
        start.setValue('16:00');
      });
      h.button('Start = 09:00', () => {
        start.setValue('09:00');
      });
      toggle(h, 'autoAdjustEnd');
      toggle(h, 'allowOvernight');
      options(h, 'minDuration', ['00:30', '01:00', '02:00']);
      options(h, 'maxDuration', ['04:00', '10:00']);
      errors(h);
    },
  },
  'TIME-A05-F20': {
    title: 'Relative constraints (disable past times)',
    behaviour:
      'minTime is now plus 30 minutes on an injected clock. Fast-forward the clock: earlier options become disabled, and an elapsed selection is flagged (cause time-elapsed) without being changed.',
    props: time({
      minTime: 'now+PT30M',
      defaultValue: '11:00',
      relativeRefreshInterval: 1000,
      now: () => at,
    }),
    setup: (h) => {
      at = Date.UTC(2024, 2, 15, 10, 0);
      log(h, 'constraint-violation');
      const note = h.note('Clock', 'UTC 10:00');
      for (const minutes of [30, 60, 120])
        h.button(`Advance ${String(minutes)} min`, () => {
          at += minutes * 60_000;
          note.textContent = `Clock: UTC ${new Date(at).toISOString().slice(11, 16)}`;
          h.el.refreshRelative();
        });
      h.button('Reset clock to 10:00', () => {
        at = Date.UTC(2024, 2, 15, 10, 0);
        note.textContent = 'Clock: UTC 10:00';
        h.el.refreshRelative();
      });
      options(h, 'relativeRefreshInterval', [500, 1000, 5000]);
      errors(h);
    },
  },
  'TIME-A05-F21': {
    title: 'Disabled option visibility mode',
    behaviour:
      'hide removes disabled options from the lists (typed disabled values are still rejected); disable-with-reason prints the reason beside each; an emptied column shows emptyListMessage.',
    props: time({
      constraintPreset: 'business',
      disabledTimes: [
        { start: '12:00', end: '13:00', reason: 'Lunch' },
        { start: '15:00', end: '16:00', reason: 'Team meeting' },
      ],
      disabledOptionMode: 'disable',
      emptyListMessage: 'Fully booked',
      inputMode: 'freeText',
    }),
    setup: (h) => {
      options(h, 'disabledOptionMode', [
        'disable',
        'hide',
        'disable-with-reason',
      ]);
      h.button('Disable every hour', () => {
        h.el.disabledHours = Array.from({ length: 24 }, (_, i) => i);
      });
      h.button('Enable hours again', () => {
        h.el.disabledHours = undefined;
      });
      errors(h);
    },
  },
};
