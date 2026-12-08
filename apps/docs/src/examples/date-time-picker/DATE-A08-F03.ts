import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A08-F03',
  title: 'Bounded window with min and max',
  description: 'Keyboard focus stays inside the window.',
  expectedBehavior: 'Keyboard focus stays inside the window.',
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
    ...([
      ['min', '2024-03-10'],
      ['max', '2024-03-20'],
    ] as [string, string][]),
  ],
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{ min: '2024-03-10', max: '2024-03-20' },
  }),
});
