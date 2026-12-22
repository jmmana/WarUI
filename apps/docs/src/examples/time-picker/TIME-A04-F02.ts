import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'TIME-A04-F02',
  tag: 'war-time-picker',
  title: '12 or 24 hour clock',
  description: 'hour-cycle overrides the clock of the language.',
  expectedBehavior: 'The value stays 14:30 and is shown on a 24 hour clock.',
  attributes: {
    label: 'Departure',
    value: '14:30',
    lang: 'en-US',
    'hour-cycle': 'h23',
  },
});
