import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A03-F02',
  tag: 'war-date-range-picker',
  title: 'Start and end inputs',
  description: 'One input for each end, with its own name.',
  expectedBehavior: 'Type both dates in the order of the language, or pick them in the calendar.',
  attributes: {
    label: 'Stay',
    value: '2024-03-10/2024-03-14',
    lang: 'es-CO',
  },
});
