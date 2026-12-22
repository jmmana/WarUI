import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A03-F27',
  tag: 'war-date-range-picker',
  title: 'Form submission',
  description: 'The form receives the ISO interval start/end under the name of the element.',
  expectedBehavior: 'Required and the length limits take part in form validation.',
  attributes: {
    label: 'Vacation',
    name: 'vacation',
    required: true,
    'min-days': '2',
    'max-days': '14',
  },
});
