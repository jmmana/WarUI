import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A01-F22',
  tag: 'war-date-range-picker',
  title: 'Set the range from code',
  description: 'rangeValue reads and writes the range as {start, end}.',
  expectedBehavior: 'The two fields show the range that code assigned.',
  attributes: {
    label: 'Stay',
  },
  properties: {
    code: 'picker.rangeValue = { start: \'2024-03-10\', end: \'2024-03-14\' };',
    values: () => ({ rangeValue: { start: '2024-03-10', end: '2024-03-14' } }),
  },
});
