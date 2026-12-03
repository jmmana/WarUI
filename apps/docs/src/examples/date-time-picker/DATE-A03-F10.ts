import {
  blurInput,
  check,
  pickerExample,
  select,
  typeSegments,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F10',
  title: 'Partial-entry tolerance',
  description:
    'A half-typed date is tracked as partial state and is not committed.',
  expectedBehavior:
    'The readout shows {month: 3, day: 14, year: null}. On blur the partial text is kept when allowPartialOnBlur is on; otherwise the invalid-entry policy applies. The committed value stays unchanged while the entry is partial.',
  controls: [
    check('allowPartialOnBlur', 'allowPartialOnBlur', true),
    select('invalidOnBlur', 'invalidOnBlur', 'revert', [
      'revert',
      'keep',
      'clear',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'partialState',
      type: 'Record<string, number | null>',
      description: 'Current partial segments.',
    },
    {
      kind: 'Property',
      name: 'isComplete',
      type: 'boolean',
      description: 'Whether every segment has a value.',
    },
    {
      kind: 'Property',
      name: 'allowPartialOnBlur',
      type: 'boolean',
      description: 'Keep partial text on blur.',
    },
    {
      kind: 'Event',
      name: 'war-partial-change',
      type: '{ partial, complete }',
      description: 'The entry changed.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['allow-partial-on-blur', true],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputMode: 'segments',
    format: 'MM/dd/yyyy',
    allowPartialOnBlur: v.allowPartialOnBlur,
    invalidOnBlur: v.invalidOnBlur,
  }),
  setup(h, v) {
    h.button('Type 0314', () => {
      typeSegments(h.el, '0314');
    });
    h.button('Blur', () => {
      blurInput(h.el);
    });
  },
  describe: (h) =>
    'partial = ' +
    JSON.stringify(h.el.partialState) +
    ', complete = ' +
    String(h.el.isComplete),
});
