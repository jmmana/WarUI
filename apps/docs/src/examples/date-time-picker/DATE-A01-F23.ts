import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F23',
  title: 'Native form integration and reset',
  description:
    'The picker is a form-associated element: it submits its value under name, takes part in validation and restores its default on form reset.',
  expectedBehavior:
    'Submit shows the FormData entry in the chosen submit-format; an empty value is omitted or submitted as "" according to empty-submit. Reset restores the default value. A required picker with no value is reported as invalid by the form.',
  controls: [
    select('submitFormat', 'submit-format', 'iso', [
      'value',
      'iso',
      'date',
      'epoch',
    ]),
    select('emptySubmit', 'empty-submit', 'omit', ['omit', 'empty']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'name',
      type: 'string',
      description: 'Form field name.',
    },
    {
      kind: 'Property',
      name: 'submitFormat',
      type: "'value' | 'iso' | 'date' | 'epoch'",
      description: 'Encoding of the submitted value.',
    },
    {
      kind: 'Property',
      name: 'emptySubmit',
      type: "'omit' | 'empty'",
      description: 'What an empty value submits.',
    },
    {
      kind: 'Property',
      name: 'required',
      type: 'boolean',
      description: 'A value is required.',
    },
  ],
  attributes: [
    ['name', 'when'],
    ['required', true],
    ['submit-format', 'iso'],
    ['default-value', '2024-03-15T10:30:00Z'],
  ],
  props: (v) => ({
    name: 'when',
    required: true,
    defaultValue: '2024-03-15T10:30:00Z',
    submitFormat: v.submitFormat,
    emptySubmit: v.emptySubmit,
  }),
  setup(h) {
    const form = h.doc.createElement('form');
    h.el.replaceWith(form);
    form.append(h.el);
    const submit = h.doc.createElement('button');
    submit.type = 'submit';
    submit.textContent = 'Submit';
    const reset = h.doc.createElement('button');
    reset.type = 'reset';
    reset.textContent = 'Reset';
    form.append(submit, reset);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        h.log('form is invalid (value missing)');
        return;
      }
      h.log(`FormData: ${JSON.stringify([...new FormData(form).entries()])}`);
    });
    h.button('Clear the value', () => void h.el.clear());
  },
});
