import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A19-F27',
  tag: 'war-date-picker',
  title: 'Forced colors',
  description: 'The chosen day stays visible with a high contrast system theme; nothing is animated.',
  expectedBehavior: 'With forced colors on, the chosen day uses the system highlight.',
  attributes: {
    label: 'Appointment',
    value: '2024-03-15',
  },
});
