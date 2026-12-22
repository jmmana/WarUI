import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A05-F12',
  tag: 'war-date-range-picker',
  title: 'Today button and presets',
  description: 'Today picks an end; quick ranges come from the application.',
  expectedBehavior: 'Choose a quick range, or press Today twice for a one day range.',
  attributes: {
    label: 'Report period',
  },
  properties: {
    code: 'picker.presets = [{ label: \'First week\', range: { start: \'2024-03-01\', end: \'2024-03-07\' } }];',
    values: () => ({ presets: [{ label: 'First week', range: { start: '2024-03-01', end: '2024-03-07' } }] }),
  },
});
