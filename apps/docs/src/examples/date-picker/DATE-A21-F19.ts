import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A21-F19',
  tag: 'war-date-picker',
  title: 'Events only for the user',
  description: 'Only choices made by people fire events.',
  expectedBehavior: 'Typing or clicking updates the line under the field; setting picker.value from code does not.',
  attributes: {
    label: 'Date',
    value: '2024-03-15',
    lang: 'en-US',
  },
});
