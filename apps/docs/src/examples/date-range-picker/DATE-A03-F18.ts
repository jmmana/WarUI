import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A03-F18',
  tag: 'war-date-range-picker',
  title: 'Invalid and inverted ranges',
  description: 'An end before the start, or a date that does not exist, is reported in the field.',
  expectedBehavior: 'Type an end earlier than the start: a message explains it and the form stays invalid.',
  attributes: {
    label: 'Period',
    value: '2024-03-10/2024-03-14',
    lang: 'en-US',
  },
});
