import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'TIME-A05-F02',
  tag: 'war-time-picker',
  title: 'Earliest and latest time',
  description: 'min and max limit the list, the spin buttons and validation.',
  expectedBehavior: 'Type 7:00: the field reports that the time is outside the limits.',
  attributes: {
    label: 'Opening hours',
    min: '08:00',
    max: '18:00',
    value: '09:00',
  },
});
