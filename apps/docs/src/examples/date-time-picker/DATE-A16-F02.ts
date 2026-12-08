import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A16-F02',
  title: 'Calendar trigger semantics',
  description: 'The button announces the selected date and expanded state.',
  expectedBehavior:
    'The button announces the selected date and expanded state.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'value / min / max',
      type: 'string',
      description: 'ISO calendar dates.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['value-type', 'iso'],
    ['iso-format', 'date'],
    ...([] as [string, string][]),
  ],
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{},
  }),
});
