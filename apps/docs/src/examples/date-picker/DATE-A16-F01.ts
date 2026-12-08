import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A16-F01',
  title: 'Accessible name and description',
  description:
    'The input is named by label and described by description; invalid sets aria-invalid.',
  expectedBehavior:
    'The input is named by label and described by description; invalid sets aria-invalid.',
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
    ...([['description', 'Business days only']] as [string, string][]),
  ],
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{ description: 'Business days only' },
  }),
});
