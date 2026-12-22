import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'TIME-A05-F03',
  tag: 'war-time-picker',
  title: 'Minute steps',
  description: 'minute-step sets the list, the spin buttons and the valid times.',
  expectedBehavior: 'With a 15 minute step, 9:10 is reported and 9:15 is accepted.',
  attributes: {
    label: 'Slot',
    'minute-step': '15',
    value: '09:15',
  },
});
