import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const now = () => Date.UTC(2024, 2, 21, 12);
const popup = { display: 'popup', now };

export const stateDemos: Record<string, Feature> = {
  'DATE-A19-F01': {
    title: 'Disabled state',
    behaviour:
      'The field cannot be edited or opened. "Enable" makes it interactive again.',
    props: { ...popup, disabled: true },
    setup: (h) => {
      h.button('Enable', () => {
        h.el.disabled = false;
      });
      h.button('Disable', () => {
        h.el.disabled = true;
      });
    },
  },
  'DATE-A19-F02': {
    title: 'Read-only state',
    behaviour:
      'The value is shown and can be selected as text, but typing and picking change nothing.',
    props: { ...popup, readonly: true },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A19-F05': {
    title: 'Open state indication',
    behaviour:
      'The open attribute is reflected on the element while the popup is shown, so it can be styled.',
    props: popup,
    setup: (h) => {
      h.button('Toggle', () => h.el.toggle());
      watch(h, ['open-change']);
    },
  },
  'DATE-A19-F06': {
    title: 'Helper text',
    behaviour: 'A description sits under the field.',
    props: { ...popup, description: 'Pick the delivery date.' },
  },
  'DATE-A19-F07': {
    title: 'Error state with message',
    behaviour:
      'The field is marked invalid and shows the message. "Clear error" removes it.',
    props: {
      ...popup,
      invalid: true,
      errorMessage: 'Choose a date within the next 30 days.',
    },
    setup: (h) => {
      h.button('Clear error', () => {
        h.el.invalid = false;
      });
      h.button('Set error', () => {
        h.el.invalid = true;
      });
    },
  },
  'DATE-A19-F14': {
    title: 'Clearable control',
    behaviour: 'The × button empties the value and fires cleared.',
    props: { ...popup, clearable: true, defaultValue: '2024-03-15' },
    setup: (h) => watch(h, ['cleared']),
  },
  'DATE-A19-F16': {
    title: 'Footer: Today action',
    behaviour: 'The Today button picks the current day.',
    props: { ...popup, showTodayButton: true, open: true },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A19-F17': {
    title: 'Footer: Clear action',
    behaviour: 'The Clear button in the calendar empties the value.',
    props: { ...popup, showClearButton: true, open: true },
    setup: (h) => watch(h, ['cleared', 'value-change']),
  },
  'DATE-A19-F18': {
    title: 'Footer: OK and Cancel actions',
    behaviour:
      'Pick a day, then OK commits it or Cancel drops the pending choice.',
    props: { ...popup, commitMode: 'confirm', open: true },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A19-F20': {
    title: 'Deferred-commit mode',
    behaviour:
      'Picking a day only stages it; the value changes after OK, and Cancel keeps the old value.',
    props: {
      ...popup,
      commitMode: 'confirm',
      open: true,
      defaultValue: '2024-03-10',
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A19-F24': {
    title: 'Form validation lifecycle',
    behaviour:
      'A required, empty picker is invalid; picking a day makes it valid. Report validity shows the state.',
    props: { ...popup, required: true, defaultValue: undefined },
    setup: (h) => {
      watch(h, ['validation']);
      h.button('Report validity', () => h.log(`valid ${h.el.checkValidity()}`));
    },
  },
  'DATE-A19-F25': {
    title: 'Programmatic state API and events',
    behaviour:
      'The buttons set disabled, readonly and invalid; each state is reflected on the element.',
    props: popup,
    setup: (h) => {
      const show = () =>
        h.log(
          `disabled=${h.el.disabled} readonly=${h.el.readonly} invalid=${h.el.invalid}`,
        );
      h.button('disabled', () => {
        h.el.disabled = !h.el.disabled;
        show();
      });
      h.button('readonly', () => {
        h.el.readonly = !h.el.readonly;
        show();
      });
      h.button('invalid', () => {
        h.el.invalid = !h.el.invalid;
        show();
      });
    },
  },
};
