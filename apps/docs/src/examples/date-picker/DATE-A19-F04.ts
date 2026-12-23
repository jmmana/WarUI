import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A19-F04',
  tag: 'war-date-picker',
  title: 'Hover feedback',
  description: 'Days and buttons react to the pointer; a disabled day does not.',
  expectedBehavior: 'Open the calendar and move over the days: the one under the pointer is shaded, except disabled ones.',
  attributes: {
    label: 'Delivery date',
    value: '2024-03-15',
    min: '2024-03-10',
  },
});
