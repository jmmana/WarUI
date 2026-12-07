import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A15-F02',
  title: 'Roving tabindex',
  description: 'Tab enters the grid once; exactly one day is in the tab order.',
  expectedBehavior:
    'Tab enters the grid once; exactly one day is in the tab order.',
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
