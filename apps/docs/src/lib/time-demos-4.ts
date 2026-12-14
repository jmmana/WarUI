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
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};

export const timeDemos4: Record<string, Feature> = {
  'TIME-A02-F15': {
    title: 'Auto-complete for partial input',
    behaviour:
      'Lenient parsing accepts a partial entry such as "9" and completes it to a time.',
    props: time({ inputMode: 'freeText', lenient: true }),
    setup: (h) => log(h, 'value-change', 'parse-error'),
  },
  'TIME-A02-F21': {
    title: 'Custom parse and format hooks',
    behaviour:
      'parseValue and formatValue let the host control how the value is read and shown.',
    props: time({
      valueType: 'plain-time',
      formatValue: (_date: Date, text: string) => `${text} h`,
    }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A08-F02': {
    title: 'Explicit direction (ltr, rtl, auto)',
    behaviour: 'The dir attribute switches the layout and arrow-key direction.',
    props: time({ display: 'inline', locale: 'ar' }),
    setup: (h) => {
      for (const dir of ['ltr', 'rtl'])
        h.button(`dir = ${dir}`, () => h.el.setAttribute('dir', dir));
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F05': {
    title: 'Locale-driven separators and padding',
    behaviour: 'The time text follows the locale conventions.',
    props: time({ hourCycle: 'h12', format: 'p' }),
    setup: (h) => options(h, 'locale', ['en-US', 'de-DE', 'fr-FR', 'ja-JP']),
  },
  'TIME-A08-F06': {
    title: 'Hour cycle conventions with override',
    behaviour: 'The hour cycle can be set per picker.',
    props: time({ hourCycle: 'h12', format: 'hh:mm a' }),
    setup: (h) => options(h, 'hourCycle', ['h11', 'h12', 'h23', 'h24']),
  },
  'TIME-A08-F08': {
    title: 'Native numbering systems',
    behaviour: 'Digits are drawn in the chosen numbering system.',
    props: time({ locale: 'en-US', numberingSystem: 'arab' }),
    setup: (h) =>
      options(h, 'numberingSystem', ['latn', 'arab', 'deva', 'thai']),
  },
  'TIME-A08-F19': {
    title: 'Localized screen reader messages',
    behaviour:
      'The picker UI text and announcements use uiLocale and can be overridden with messages.',
    props: time({
      display: 'popup',
      uiLocale: 'es',
      messages: { open: 'Elegir la hora' },
    }),
    setup: (h) => options(h, 'uiLocale', ['en', 'es']),
  },
  'TIME-A08-F20': {
    title: 'Runtime locale and direction switching',
    behaviour: 'Changing the locale keeps the chosen time.',
    props: time({ hourCycle: 'h12', format: 'p' }),
    setup: (h) => options(h, 'locale', ['en-US', 'ar-EG', 'de-DE']),
  },
  'TIME-A09-F09': {
    title: 'Per-part class overrides',
    behaviour: 'classNames adds classes to named parts of the picker.',
    props: time({
      classNames: { base: 'my-time-base', input: 'my-time-input' },
    }),
  },
  'TIME-A09-F11': {
    title: 'State styling hooks',
    behaviour:
      'The base part exposes data attributes for invalid and disabled.',
    props: time({ required: true, defaultValue: undefined, invalid: true }),
    setup: (h) => {
      h.button('toggle disabled', () => {
        h.el.disabled = !h.el.disabled;
      });
    },
  },
  'TIME-A10-F09': {
    title: 'Imperative open, close and toggle',
    behaviour: 'show(), hide() and toggle() control the popup from code.',
    props: time({ display: 'popup' }),
    setup: (h) => {
      h.button('show()', () => h.el.show());
      h.button('hide()', () => h.el.hide());
      h.button('toggle()', () => h.el.toggle());
      log(h, 'open', 'close');
    },
  },
  'TIME-A10-F14': {
    title: 'Scroll handling strategy',
    behaviour: 'The popup follows, closes or blocks the page when it scrolls.',
    props: time({ display: 'popup', scrollPolicy: 'reposition' }),
    setup: (h) => options(h, 'scrollPolicy', ['reposition', 'close', 'block']),
  },
  'TIME-A10-F16': {
    title: 'Nesting inside modal dialogs',
    behaviour: 'In modal mode the popup traps focus and Escape closes only it.',
    props: time({ display: 'popup', modalPopup: true }),
    setup: (h) => log(h, 'open', 'close'),
  },
  'TIME-A11-F01': {
    title: 'Native form submission',
    behaviour: 'The picked time is submitted with the form under its name.',
    props: time({ name: 'start' }),
    setup: (h) => {
      inForm(h);
      h.el.setAttribute('name', 'start');
    },
  },
  'TIME-A11-F02': {
    title: 'Form reset restores the default',
    behaviour: 'Reset returns the field to its default time.',
    props: time({ name: 'start' }),
    setup: (h) => {
      inForm(h);
      h.el.setAttribute('name', 'start');
    },
  },
  'TIME-A11-F05': {
    title: 'Configurable submit value format',
    behaviour: 'submitFormat chooses what the form receives.',
    props: time({ name: 'start', submitFormat: 'value' }),
    setup: (h) => {
      inForm(h);
      h.el.setAttribute('name', 'start');
      options(h, 'submitFormat', ['value', 'iso']);
    },
  },
  'TIME-A11-F19': {
    title: 'Clearable and empty values',
    behaviour:
      'The clear button empties the field; emptySubmit controls what the form sends.',
    props: time({ clearable: true, emptySubmit: 'empty', name: 'start' }),
    setup: (h) => {
      inForm(h);
      h.el.setAttribute('name', 'start');
      options(h, 'emptySubmit', ['omit', 'empty']);
    },
  },
};
