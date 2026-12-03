import { pickerExample, select, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F03',
  title: 'Clear button',
  description:
    'An optional inline button that empties the value, with configurable visibility.',
  expectedBehavior:
    'Clicking the button empties the input, emits war-cleared and a value change to null, and keeps focus in the field. clear() behaves the same. The button is hidden when the field is disabled or read-only, and when there is no value with visibility hasValue.',
  controls: [
    select('clearButtonVisibility', 'clearButtonVisibility', 'hasValue', [
      'always',
      'hasValue',
      'hoverOrFocus',
    ]),
    text('clearButtonLabel', 'clearButtonLabel', 'Clear date'),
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
      name: 'clearButtonVisibility',
      type: "'always' | 'hasValue' | 'hoverOrFocus'",
      description: 'When it is visible.',
    },
    {
      kind: 'Property',
      name: 'clearButtonLabel',
      type: 'string',
      description: 'Accessible name.',
    },
    {
      kind: 'Method',
      name: 'clear()',
      type: '() => boolean',
      description: 'Programmatic clear.',
    },
    {
      kind: 'Event',
      name: 'war-cleared',
      type: '{}',
      description: 'The clear button was used.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['clearable', true],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    clearable: true,
    clearButtonVisibility: v.clearButtonVisibility,
    clearButtonLabel: String(v.clearButtonLabel),
    defaultValue: new Date('2025-03-14T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Call clear()', () => {
      h.el.clear();
    });
    h.button('Set a value', () => {
      h.el.setValue(new Date('2025-03-14T00:00:00Z'));
    });
  },
});
