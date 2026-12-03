import {
  blurInput,
  check,
  pickerExample,
  select,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F01',
  title: 'Basic typed date entry',
  description:
    'The editable input accepts a typed date in the configured format. On commit the text becomes the value.',
  expectedBehavior:
    'Typing a complete valid date and pressing Enter or leaving the field updates the value readout. Changing the format re-renders the current value in the new pattern without changing it. An empty input commits null.',
  controls: [
    select('format', 'format', 'MM/dd/yyyy', [
      'MM/dd/yyyy',
      'dd.MM.yyyy',
      'yyyy-MM-dd',
    ]),
    check('prefilled', 'Start with a value', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'format',
      type: 'string',
      description: 'Token pattern used for display and parsing.',
    },
    {
      kind: 'Property',
      name: 'value',
      type: 'Date | null',
      description: 'Committed value.',
    },
    {
      kind: 'Event',
      name: 'war-value-change',
      type: '{ value, previousValue, source }',
      description: 'Fires once per committed change.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['format', 'MM/dd/yyyy'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    format: String(v.format),
    ...(v.prefilled === true
      ? { defaultValue: new Date('2025-03-14T00:00:00Z') }
      : {}),
  }),
  setup(h, v) {
    h.button('Type 03/14/2025 and blur', () => {
      const f = String(v.format);
      const text =
        f === 'dd.MM.yyyy'
          ? '14.03.2025'
          : f === 'yyyy-MM-dd'
            ? '2025-03-14'
            : '03/14/2025';
      typeInto(h.el, text);
      blurInput(h.el);
    });
    h.button('Empty the field', () => {
      typeInto(h.el, '');
      blurInput(h.el);
    });
  },
});
