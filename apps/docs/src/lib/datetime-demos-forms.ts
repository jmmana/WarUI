import { inForm, type Feature } from './datetime-feature.js';

const form: Feature['setup'] = (h) => void inForm(h);

export const formDemos: Record<string, Feature> = {
  'DATE-A20-F01': {
    title: 'Native form submission by name',
    behaviour: 'Submit sends date=2024-03-15 through the real form.',
    setup: form,
  },
  'DATE-A20-F02': {
    title: 'Form-associated custom element',
    behaviour:
      'The picker is listed in form.elements with no hidden input of its own.',
    setup: (h) => {
      const f = inForm(h);
      h.button('Count form elements', () =>
        h.log(`in form.elements: ${[...f.elements].includes(h.el)}`),
      );
    },
  },
  'DATE-A20-F03': {
    title: 'Initial value from defaultValue',
    behaviour: 'The field starts at the default and submits it untouched.',
    props: { defaultValue: '2024-03-20' },
    setup: form,
  },
  'DATE-A20-F04': {
    title: 'Form reset restores the initial value',
    behaviour: 'Pick another day, press Reset and the 15th is back.',
    setup: form,
  },
  'DATE-A20-F05': {
    title: 'Browser state restore',
    behaviour:
      'The browser callback formStateRestoreCallback puts a saved value back.',
    setup: (h) => {
      inForm(h);
      h.button('Restore 2024-03-22', () =>
        h.el.formStateRestoreCallback('2024-03-22'),
      );
    },
  },
  'DATE-A20-F06': {
    title: 'Required constraint with the validity API',
    behaviour: 'Empty and required: validity.valueMissing is true.',
    props: { required: true, defaultValue: undefined },
    setup: (h) => {
      inForm(h);
      h.button('Inspect validity', () =>
        h.log(`valueMissing=${h.el.validity?.valueMissing}`),
      );
    },
  },
  'DATE-A20-F07': {
    title: 'Minimum and maximum validity flags',
    behaviour:
      'Move the bounds past the chosen day: rangeUnderflow or rangeOverflow is raised.',
    setup: (h) => {
      inForm(h);
      h.button('Minimum 2024-03-20', () => {
        h.el.min = '2024-03-20';
      });
      h.button('Maximum 2024-03-10', () => {
        h.el.min = undefined;
        h.el.max = '2024-03-10';
      });
    },
    script: "picker.min = '2024-03-20';",
  },
  'DATE-A20-F08': {
    title: 'badInput for unparseable text',
    behaviour: 'Type "abc" and leave: validity.badInput is true.',
    setup: form,
  },
  'DATE-A20-F09': {
    title: 'Custom validity with setCustomValidity',
    behaviour: 'A server message blocks submission until it is cleared.',
    setup: (h) => {
      inForm(h);
      h.button('Set server error', () =>
        h.el.setCustomValidity('That day was just taken.'),
      );
      h.button('Clear error', () => h.el.setCustomValidity(''));
    },
    script: "picker.setCustomValidity('That day was just taken.');",
  },
  'DATE-A20-F10': {
    title: 'checkValidity, reportValidity and invalid',
    behaviour:
      'Checking an empty required field fires the native invalid event.',
    props: { required: true, defaultValue: undefined },
    setup: (h) => {
      inForm(h);
      h.el.addEventListener('invalid', () => h.log('invalid event'));
      h.button('checkValidity', () => h.log(`${h.el.checkValidity()}`));
      h.button('reportValidity', () => h.log(`${h.el.reportValidity()}`));
    },
    script: 'picker.checkValidity();\npicker.reportValidity();',
  },
  'DATE-A20-F11': {
    title: 'Touched state tracking',
    behaviour:
      'After focus leaves, picker.touched is true and data-touched is set.',
    setup: form,
  },
  'DATE-A20-F12': {
    title: 'Dirty state tracking',
    behaviour:
      'A user choice sets picker.dirty and data-dirty; Reset clears both.',
    setup: form,
  },
  'DATE-A20-F13': {
    title: 'Disabled fieldset participation',
    behaviour:
      'Disabling the fieldset disables the picker and drops it from the data; enabling restores it.',
    setup: (h) => {
      const f = inForm(h);
      const set = h.doc.createElement('fieldset');
      h.el.replaceWith(set);
      set.append(h.el);
      h.button('Toggle fieldset', () => {
        set.disabled = !set.disabled;
        f.requestSubmit();
      });
    },
  },
  'DATE-A20-F14': {
    title: 'Read-only in forms',
    behaviour:
      'The value cannot be changed by the user but is still submitted.',
    props: { readonly: true },
    setup: form,
  },
  'DATE-A20-F15': {
    title: 'Configurable serialization format',
    behaviour: 'The same day is submitted as epoch milliseconds.',
    props: { submitFormat: 'epoch' },
    setup: form,
  },
  'DATE-A20-F16': {
    title: 'Custom serializer function',
    behaviour: 'serializeForm turns the value into day-month-year.',
    props: {
      serializeForm: (value: unknown) =>
        String(value).split('-').reverse().join('/'),
    },
    setup: form,
  },
  'DATE-A20-F17': {
    title: 'Range mode serialization',
    behaviour: 'A range is submitted as an ISO interval, start/end.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    },
    setup: form,
  },
  'DATE-A20-F19': {
    title: 'Timezone-aware serialization',
    behaviour:
      'With submit-format date, the calendar day of the chosen zone is sent.',
    props: {
      mode: 'datetime',
      isoFormat: 'instant',
      timeZone: 'Pacific/Auckland',
      submitFormat: 'date',
      defaultValue: '2024-03-15T20:00:00Z',
    },
    setup: form,
  },
  'DATE-A20-F20': {
    title: 'Empty value submission policy',
    behaviour:
      'An empty picker with empty-submit="omit" sends no entry at all.',
    props: { emptySubmit: 'omit', defaultValue: undefined },
    setup: form,
  },
  'DATE-A20-F21': {
    title: 'External form association',
    behaviour:
      'The picker sits outside the form and joins it with the form attribute.',
    setup: (h) => {
      const f = inForm(h);
      f.id = 'date-external-form';
      h.el.setAttribute('form', f.id);
      f.before(h.el);
    },
    script: '<war-date-time-picker form="booking" name="date">',
  },
  'DATE-A20-F22': {
    title: 'Validation message timing',
    behaviour:
      'The required error appears only after the first submit attempt.',
    props: {
      required: true,
      defaultValue: undefined,
      showValidationOn: 'submit',
      errorMessage: 'Choose a date.',
    },
    setup: form,
  },
  'DATE-A20-F23': {
    title: 'Validation state styling hooks',
    behaviour:
      'The host exposes data-invalid, data-touched and data-dirty for your CSS.',
    props: { required: true, defaultValue: undefined },
    setup: (h) => {
      inForm(h);
      const style = h.doc.createElement('style');
      style.textContent =
        'war-date-time-picker[data-invalid] { outline: 2px dashed currentcolor; }';
      h.toolbar.append(style);
    },
    script: 'war-date-time-picker[data-invalid] { outline: 2px dashed; }',
  },
  'DATE-A20-F27': {
    title: 'formdata event hook',
    behaviour:
      'A formdata listener adds the weekday next to the date at submit time.',
    setup: (h) => {
      inForm(h).addEventListener('formdata', (event) => {
        const day = String(event.formData.get('date'));
        event.formData.set('weekday', String(new Date(day).getUTCDay()));
      });
    },
    script:
      "form.addEventListener('formdata', (e) => e.formData.set('weekday', '5'));",
  },
};
