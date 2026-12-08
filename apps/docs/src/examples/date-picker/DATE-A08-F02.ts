import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A08-F02',
  title: 'Maximum selectable date',
  description: 'Days after max cannot be picked.',
  expectedBehavior: 'Days after max cannot be picked.',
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
    ...([['max', '2024-03-20']] as [string, string][]),
  ],
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{ max: '2024-03-20' },
  }),
});
