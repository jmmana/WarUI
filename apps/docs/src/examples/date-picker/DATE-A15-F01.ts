import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A15-F01',
  title: 'Arrow-key day and week navigation',
  description: 'Left and right move one day; up and down move one week.',
  expectedBehavior: 'Left and right move one day; up and down move one week.',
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
