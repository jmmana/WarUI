import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A08-F01',
  title: 'Minimum selectable date',
  description: 'Days before min cannot be picked.',
  expectedBehavior: 'Days before min cannot be picked.',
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
    ...([['min', '2024-03-10']] as [string, string][]),
  ],
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{ min: '2024-03-10' },
  }),
});
