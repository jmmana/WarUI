import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);
const typed = (extra: Record<string, unknown> = {}) => ({ now, ...extra });
const type = (h: Harness, text: string) => {
  const input =
    h.el.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
  if (!input) return;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
};

export const testingSafetyDemos: Record<string, Feature> = {
  'DATE-A27-F02': {
    title: 'Part attributes for structural selection',
    behaviour:
      'The button lists the shadow parts a test or a stylesheet can target.',
    props: typed(),
    setup: (h) => {
      h.button('List parts', () => {
        const parts = new Set(
          [...(h.el.shadowRoot?.querySelectorAll('[part]') ?? [])].map((n) =>
            n.getAttribute('part'),
          ),
        );
        h.log([...parts].join(', '));
      });
    },
  },
  'DATE-A27-F03': {
    title: 'State attributes for assertions',
    behaviour:
      'Days expose data-day, data-selected and data-today, so tests need no text matching.',
    props: typed(),
    setup: (h) => {
      h.button('Read state', () => {
        const root = h.el.shadowRoot;
        const day = (s: string) =>
          root?.querySelector(s)?.getAttribute('data-day');
        h.log(
          `selected ${day('[data-selected]')} today ${day('[data-today]')}`,
        );
      });
    },
  },
  'DATE-A27-F04': {
    title: 'Mockable clock',
    behaviour:
      'now is a function: the picker treats 2030-01-05 as today because the clock says so.',
    props: { now: () => Date.UTC(2030, 0, 5, 12), defaultValue: undefined },
  },
  'DATE-A27-F05': {
    title: "'Today' injection",
    behaviour: 'today marks a chosen day whatever the real date is.',
    props: {
      today: Date.UTC(2024, 2, 8),
      viewDate: Date.UTC(2024, 2, 15),
    },
  },
  'DATE-A27-F20': {
    title: 'Event recorder',
    behaviour: 'Every public event of an interaction is logged in order.',
    props: typed({ display: 'popup' }),
    setup: (h) => {
      watch(h, ['before-open', 'open-change', 'value-change']);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A28-F06': {
    title: 'Developer warning for an unparsable value',
    behaviour:
      'Set a bad value: the picker reports invalid instead of guessing a date.',
    props: { defaultValue: undefined, value: '2024-03-15' },
    setup: (h) => {
      watch(h, ['invalid']);
      h.button('value = "31/31/31"', () => {
        h.el.value = '31/31/31';
      });
    },
  },
  'DATE-A29-F01': {
    title: 'Labels are rendered as plain text',
    behaviour:
      'The description contains markup; it is shown literally and creates no elements.',
    props: typed({ description: '<img src=x onerror=alert(1)> Delivery' }),
  },
  'DATE-A29-F06': {
    title: 'Invalid typed input',
    behaviour:
      'Typing nonsense keeps the previous value and reports a parse error.',
    props: typed({ invalidOnBlur: 'keep' }),
    setup: (h) => {
      watch(h, ['parse-error']);
      h.button('Type "soon"', () => type(h, 'soon'));
    },
  },
  'DATE-A29-F07': {
    title: 'Leap years',
    behaviour: 'February 2024 has 29 days; 2023 and 2100 have 28.',
    props: typed({ defaultValue: '2024-02-15' }),
    setup: (h) => {
      for (const year of [2023, 2024, 2100])
        h.button(`February ${year}`, () => void h.el.goToMonth(year, 2));
    },
  },
  'DATE-A29-F08': {
    title: 'Month-end clamping on navigation',
    behaviour:
      'Focus January 31 and press PageDown: focus lands on February 29, not in March.',
    props: typed({ defaultValue: '2024-01-31' }),
  },
  'DATE-A29-F09': {
    title: 'Defensive min and max',
    behaviour:
      'A typed year far outside the bounds is reported and clamped to the limit.',
    props: typed({ min: '2000-01-01', max: '2030-12-31' }),
    setup: (h) => {
      watch(h, ['range-violation']);
      h.button('Type 9999-01-01', () => type(h, '9999-01-01'));
    },
  },
  'DATE-A29-F11': {
    title: 'Two-digit year pivot',
    behaviour: 'With a pivot of 50, "30" is 2030 and "70" is 1970.',
    props: typed({
      format: 'dd/MM/yy',
      twoDigitYear: 'pivot',
      twoDigitYearPivot: 50,
    }),
    setup: (h) => {
      h.button('Type 15/03/30', () => type(h, '15/03/30'));
      h.button('Type 15/03/70', () => type(h, '15/03/70'));
    },
  },
  'DATE-A29-F12': {
    title: 'Date-only values are DST safe',
    behaviour:
      'In New York, picking the spring-forward day yields exactly 2024-03-10.',
    props: typed({ timeZone: 'America/New_York' }),
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A29-F20': {
    title: 'Structured validation errors',
    behaviour:
      'The validation event carries valid, a reason code and a message.',
    props: typed({ required: true, defaultValue: undefined }),
    setup: (h) => {
      watch(h, ['validation']);
      h.button('checkValidity()', () => void h.el.checkValidity());
    },
  },
  'DATE-A27-F12': {
    title: 'Test mode without animations',
    behaviour: 'noAnimation turns transitions off for stable screenshots.',
    props: typed({ noAnimation: true, display: 'popup' }),
    setup: (h) => {
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A27-F13': {
    title: 'Pinned locale for deterministic text',
    behaviour:
      'With locale and format fixed, the same value prints the same text on every machine.',
    props: typed({ locale: 'fr-FR', format: 'd MMMM yyyy' }),
  },
  'DATE-A28-F07': {
    title: 'Conflicting settings are reported',
    behaviour:
      'A minimum time after the maximum is listed by getConstraintConflicts().',
    props: typed({ mode: 'datetime', minTime: '18:00', maxTime: '09:00' }),
    setup: (h) => {
      h.button('getConstraintConflicts()', () =>
        h.log(h.el.getConstraintConflicts().join(' ') || 'none'),
      );
    },
  },
  'DATE-A29-F13': {
    title: 'Pasted text is parsed, not trusted',
    behaviour:
      'Pasting a date with surrounding spaces works; pasting markup is rejected.',
    props: typed(),
    setup: (h) => {
      watch(h, ['paste', 'paste-rejected']);
      h.button('Paste " 2024-04-02 "', () =>
        h.log(`accepted ${h.el.pasteText(' 2024-04-02 ')}`),
      );
      h.button('Paste "<b>x</b>"', () =>
        h.log(`accepted ${h.el.pasteText('<b>x</b>')}`),
      );
    },
  },
  'DATE-A29-F18': {
    title: 'Malformed option values fall back',
    behaviour:
      'firstDayOfWeek 42 is ignored with a console warning; the calendar still renders with the locale default.',
    props: typed({ firstDayOfWeek: 42 }),
  },
};
