import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'TIME-A05-F16',
  tag: 'war-time-picker',
  title: 'Required time in a form',
  description: 'The value HH:mm is submitted with the form, and a required field blocks it when empty.',
  expectedBehavior: 'Submit the form without a time: the browser points at the field.',
  attributes: {
    label: 'Pickup',
    name: 'pickup',
    required: true,
  },
});
