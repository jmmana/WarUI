import {
  blurInput,
  pickerExample,
  select,
  text,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F20',
  title: 'Invalid entry policy on blur',
  description:
    'Decides what happens to text that cannot be parsed when the field loses focus.',
  expectedBehavior:
    'After typing an invalid date and blurring: revert restores the committed text, keep shows the error state with the message, and clear sets null.',
  controls: [
    select('invalidOnBlur', 'invalidOnBlur', 'revert', [
      'revert',
      'keep',
      'clear',
    ]),
    text('errorMessage', 'errorMessage', 'Enter a valid date'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'invalidOnBlur',
      type: "'revert' | 'keep' | 'clear'",
      description: 'Policy.',
    },
    {
      kind: 'Property',
      name: 'errorMessage',
      type: 'string',
      description: 'Message shown with the error state.',
    },
    {
      kind: 'Event',
      name: 'war-parse-error',
      type: '{ text, reason }',
      description: 'Parsing failed.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['invalid-on-blur', 'revert'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    invalidOnBlur: v.invalidOnBlur,
    errorMessage: String(v.errorMessage),
    defaultValue: new Date('2025-03-14T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Type 13/45/2025 and blur', () => {
      typeInto(h.el, '13/45/2025');
      blurInput(h.el);
    });
  },
});
