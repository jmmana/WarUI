import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A05-F02',
  tag: 'war-date-range-picker',
  title: 'Two linked months',
  description: 'Two months side by side on wide screens and one on narrow screens.',
  expectedBehavior: 'Open the calendar: the second month follows the first.',
  attributes: {
    label: 'Trip',
    value: '2024-03-28/2024-04-03',
  },
});
