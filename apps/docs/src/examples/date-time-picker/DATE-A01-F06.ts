import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F06',
  title: 'Null and empty value handling',
  description:
    'An empty picker emits exactly one configured empty value; it never emits Invalid Date, NaN or an empty string.',
  expectedBehavior:
    'Clear emits the empty value once; clearing an already empty picker emits nothing. An empty string passed as an ISO value is treated as empty with a development warning. clear() works even when the clear button is hidden.',
  controls: [
    check('clearable', 'Show clear button', true),
    select('emptyValue', 'emptyValue', 'null', ['null', 'undefined']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'clearable',
      type: 'boolean',
      description: 'Show the clear button.',
    },
    {
      kind: 'Property',
      name: 'emptyValue',
      type: 'null | undefined',
      description: 'What an empty picker reports.',
    },
    {
      kind: 'Method',
      name: 'clear()',
      type: '(options?: { silent?: boolean }) => boolean',
      description: 'Empties the value; works regardless of the button.',
    },
  ],
  attributes: [
    ['clearable', true],
    ['default-value', '2024-03-15T10:30:00Z'],
  ],
  props: (v) => ({
    clearable: v.clearable === true,
    emptyValue: v.emptyValue === 'null' ? null : undefined,
    defaultValue: '2024-03-15T10:30:00Z',
    valueType: 'iso',
  }),
  setup(h) {
    h.button('clear()', () => void h.el.clear());
    h.button('setValue("") (warns, empty)', () => void h.el.setValue(''));
    h.button(
      'Restore a value',
      () => void h.el.setValue('2024-03-15T10:30:00Z'),
    );
  },
});
