import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'TIME-A04-F03',
  tag: 'war-time-picker',
  title: 'Clock of the language',
  description: 'Without hour-cycle the language decides between AM/PM and 24 hours.',
  expectedBehavior: 'An en-US field shows 02:30 PM.',
  attributes: {
    label: 'Departure',
    value: '14:30',
    lang: 'en-US',
  },
});
