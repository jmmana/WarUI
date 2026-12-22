import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A21-F20',
  tag: 'war-date-picker',
  title: 'Silent programmatic updates',
  description: 'The application sets the value without hearing it back.',
  expectedBehavior: 'Set picker.value from the console: the field changes and no war-change fires.',
  attributes: {
    label: 'Start date',
    value: '2024-02-29',
    lang: 'es-CO',
  },
});
