import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const toggle = (
  h: Harness,
  label: string,
  prop: string,
  a: unknown,
  b: unknown,
) =>
  h.button(label, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = el[prop] === a ? b : a;
    h.log(`${prop} = ${String(el[prop])}`);
  });
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};

export const timeDemos2: Record<string, Feature> = {
  'TIME-A05-F01': {
    title: 'Minimum time (minTime)',
    behaviour: 'Hours before minTime (09:00) cannot be chosen.',
    props: time({ minTime: '09:00', defaultValue: '10:00', display: 'inline' }),
  },
  'TIME-A05-F02': {
    title: 'Maximum time and min/max window',
    behaviour: 'Only times between 09:00 and 17:00 can be chosen.',
    props: time({
      minTime: '09:00',
      maxTime: '17:00',
      defaultValue: '10:00',
      display: 'inline',
    }),
  },
  'TIME-A05-F03': {
    title: 'Minute step intervals',
    behaviour: 'Minutes advance by the chosen step.',
    props: time({ display: 'inline', minuteStep: 15 }),
    setup: (h) => options(h, 'minuteStep', [5, 15, 30]),
  },
  'TIME-A05-F04': {
    title: 'Per-unit steps (hour, minute, second)',
    behaviour: 'Minute and second steps are independent.',
    props: time({
      display: 'inline',
      showSeconds: true,
      format: 'HH:mm:ss',
      minuteStep: 10,
      secondStep: 15,
      defaultValue: '10:30:15',
    }),
  },
  'TIME-A05-F07': {
    title: 'Disabled time via callback',
    behaviour: 'A function disables odd hours and minute 45.',
    props: time({
      display: 'inline',
      isTimeDisabled: (unit: string, value: number) =>
        (unit === 'hour' && value % 2 === 1) ||
        (unit === 'minute' && value === 45),
    }),
  },
  'TIME-A05-F08': {
    title: 'Disabled time ranges',
    behaviour: '12:00 to 14:00 is blocked (lunch).',
    props: time({
      display: 'inline',
      disabledTimes: [{ start: '12:00', end: '14:00', reason: 'Lunch break' }],
    }),
  },
  'TIME-A05-F11': {
    title: 'Required validation',
    behaviour:
      'A required time field is invalid when empty; Submit is blocked inside a form.',
    props: time({ defaultValue: undefined, required: true }),
    setup: (h) => {
      inForm(h);
    },
  },
  'TIME-A05-F12': {
    title: 'Typed input parsing and badInput',
    behaviour:
      'Type text that is not a time: the field becomes invalid and reports it.',
    props: time({ inputMode: 'freeText' }),
    setup: (h) => log(h, 'parse-error', 'invalid'),
  },
  'TIME-A05-F15': {
    title: 'Validation states and error presentation',
    behaviour: 'An invalid time shows the error message under the field.',
    props: time({
      inputMode: 'freeText',
      errorMessage: 'Enter a time such as 14:30.',
    }),
  },
  'TIME-A05-F16': {
    title: 'Native form integration',
    behaviour:
      'In a form the time is submitted with the field and blocks Submit when invalid.',
    props: time({ required: true, defaultValue: undefined }),
    setup: (h) => {
      inForm(h);
    },
  },
  'TIME-A05-F17': {
    title: 'Constraint-violation events',
    behaviour: 'Out-of-range entries raise the invalid event with the reason.',
    props: time({ minTime: '09:00', maxTime: '17:00', inputMode: 'freeText' }),
    setup: (h) => log(h, 'value-change', 'invalid'),
  },
  'TIME-A05-F18': {
    title: 'Programmatic validation methods',
    behaviour:
      'checkValidity() and getConstraintConflicts() report the state on demand.',
    props: time({
      minTime: '09:00',
      maxTime: '17:00',
      required: true,
      defaultValue: undefined,
    }),
    setup: (h) => {
      h.button('checkValidity()', () => h.log(String(h.el.checkValidity())));
      h.button('getConstraintConflicts()', () =>
        h.log(JSON.stringify(h.el.getConstraintConflicts())),
      );
    },
  },
  'TIME-A07-F01': {
    title: 'Accessible name, label and format hint association',
    behaviour: 'The label and the format hint are tied to the field.',
    props: time({
      label: 'Meeting time',
      description: '24-hour clock',
      showFormatHint: true,
    }),
  },
  'TIME-A07-F03': {
    title: 'Keyboard operation of input segments',
    behaviour:
      'Tab to the field and use the arrow keys to move between segments and step them.',
    props: time({ inputMode: 'segments' }),
  },
  'TIME-A07-F10': {
    title: 'Live-region announcements of value changes',
    behaviour: 'Each change is announced through a live region.',
    props: time({ inputMode: 'segments', announce: true }),
    setup: (h) => log(h, 'announce'),
  },
  'TIME-A07-F11': {
    title: 'Accessible validation and error messaging',
    behaviour:
      'An invalid entry is announced and described by the error message.',
    props: time({
      inputMode: 'freeText',
      errorMessage: 'Enter a time such as 14:30.',
    }),
    setup: (h) => log(h, 'invalid', 'announce'),
  },
  'TIME-A07-F12': {
    title: 'Disabled, readonly and unavailable time states',
    behaviour: 'Disabled and read-only states.',
    props: time(),
    setup: (h) => {
      toggle(h, 'Toggle disabled', 'disabled', true, false);
      toggle(h, 'Toggle readonly', 'readonly', true, false);
    },
  },
  'TIME-A07-F13': {
    title: 'Localized ARIA strings, hour cycles and RTL',
    behaviour: 'Localized labels, hour cycle and right-to-left direction.',
    props: time({ locale: 'ar-EG', format: undefined, hourCycle: undefined }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A07-F17': {
    title: 'Reduced-motion support',
    behaviour:
      'With reduced motion requested the popup opens without animation.',
    props: time({ display: 'popup', noAnimation: true }),
  },
  'TIME-A09-F02': {
    title: 'Light and dark themes',
    behaviour: 'Light, dark or automatic colour scheme.',
    props: time({ display: 'inline' }),
    setup: (h) => options(h, 'colorScheme', ['light', 'dark', 'auto']),
  },
  'TIME-A09-F04': {
    title: 'Size variants',
    behaviour: 'Small, medium and large sizes.',
    props: time(),
    setup: (h) => options(h, 'size', ['sm', 'md', 'lg']),
  },
  'TIME-A09-F05': {
    title: 'Density variants for option lists',
    behaviour: 'Compact and comfortable density of the time lists.',
    props: time({ display: 'inline' }),
    setup: (h) => options(h, 'density', ['compact', 'comfortable']),
  },
  'TIME-A09-F07': {
    title: 'Accent color derivation',
    behaviour: 'An accent colour is applied to the selection.',
    props: time({ display: 'inline', accent: '#7a1fa2' }),
    setup: (h) => options(h, 'accent', ['#7a1fa2', '#0b6e4f', '#ffd400']),
  },
  'TIME-A09-F17': {
    title: 'Reduced motion support',
    behaviour: 'Animations off for users who ask for reduced motion.',
    props: time({ display: 'popup' }),
    setup: (h) => toggle(h, 'Toggle noAnimation', 'noAnimation', true, false),
  },
  'TIME-A09-F18': {
    title: 'Unstyled mode',
    behaviour: 'Unstyled mode removes the built-in look.',
    props: time({ display: 'inline' }),
    setup: (h) => toggle(h, 'Toggle unstyled', 'unstyled', true, false),
  },
  'TIME-A10-F01': {
    title: 'Open Trigger Modes (click, focus, icon, manual)',
    behaviour:
      'The popup opens when the field gets focus, or only by click or key.',
    props: time({ display: 'popup', openOnFocus: true }),
    setup: (h) => {
      log(h, 'open-change');
      toggle(h, 'Toggle openOnFocus', 'openOnFocus', true, false);
    },
  },
  'TIME-A10-F03': {
    title: 'Keyboard Open and Close Shortcuts',
    behaviour: 'Keyboard shortcuts open the popup.',
    props: time({ display: 'popup', openOnKey: true }),
    setup: (h) => log(h, 'open-change', 'value-change'),
  },
  'TIME-A10-F05': {
    title: 'Close-on-Select vs Require-Confirm',
    behaviour: 'Close on select, or keep the popup open until it is dismissed.',
    props: time({ display: 'popup', closeOnSelect: true }),
    setup: (h) => {
      log(h, 'open-change');
      toggle(h, 'Toggle closeOnSelect', 'closeOnSelect', true, false);
    },
  },
  'TIME-A10-F06': {
    title: 'Outside-Click Dismissal Policy',
    behaviour:
      'Clicking outside closes the popup, unless keepOnOutside is set.',
    props: time({ display: 'popup', open: true }),
    setup: (h) => {
      log(h, 'open-change');
      toggle(h, 'Toggle keepOnOutside', 'keepOnOutside', true, false);
    },
  },
  'TIME-A10-F07': {
    title: 'Escape Key Behaviour and Layering',
    behaviour: 'Escape closes the popup, unless keepOnEscape is set.',
    props: time({ display: 'popup', open: true }),
    setup: (h) => {
      log(h, 'open-change');
      toggle(h, 'Toggle keepOnEscape', 'keepOnEscape', true, false);
    },
  },
  'TIME-A10-F08': {
    title: 'Controlled Open State and openChange Event',
    behaviour:
      'Controlled open state: the buttons set open and every change fires open-change.',
    props: time({ display: 'popup' }),
    setup: (h) => {
      log(h, 'open-change');
      h.button('open = true', () => {
        h.el.open = true;
      });
      h.button('open = false', () => {
        h.el.open = false;
      });
    },
  },
  'TIME-A10-F10': {
    title: 'Cancelable Lifecycle Events',
    behaviour: 'Watch the open-change events as the popup opens and closes.',
    props: time({ display: 'popup' }),
    setup: (h) => log(h, 'open-change', 'value-change'),
  },
  'TIME-A10-F11': {
    title: 'Placement and Offset Options',
    behaviour: 'Popup placement.',
    props: time({ display: 'popup', open: true }),
    setup: (h) =>
      options(h, 'placement', [
        'bottom-start',
        'bottom-end',
        'top-start',
        'top-end',
      ]),
  },
  'TIME-A10-F12': {
    title: 'Collision-Aware Flip and Shift',
    behaviour: 'Near the viewport edge the popup flips to the other side.',
    props: time({ display: 'popup', flip: true }),
    setup: (h) => {
      h.el.style.cssText = 'display:block;margin-top:4rem';
      toggle(h, 'Toggle flip', 'flip', true, false);
    },
  },
  'TIME-A10-F21': {
    title: 'Open/Close Animation and Reduced Motion',
    behaviour:
      'The popup opens and closes with a short animation unless motion is reduced.',
    props: time({ display: 'popup' }),
    setup: (h) => toggle(h, 'Toggle noAnimation', 'noAnimation', true, false),
  },
};
