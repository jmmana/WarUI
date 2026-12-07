import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A08-F14',
  title: 'Out-of-range typed input',
  description:
    'Typing 2024-04-01 reports a range violation and marks the field invalid.',
  expectedBehavior:
    'Typing 2024-04-01 reports a range violation and marks the field invalid.',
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
      ['out-of-range', 'reject'],
    ] as [string, string][]),
  ],
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{
      min: '2024-03-10',
      max: '2024-03-20',
      outOfRange: 'reject',
      errorMessage: 'Out of range',
    },
  }),
});
