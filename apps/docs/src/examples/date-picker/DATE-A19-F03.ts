import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A19-F03',
  tag: 'war-date-picker',
  title: 'Focus ring and label',
  description: 'Clicking the label or tabbing in puts a visible focus ring on the text field.',
  expectedBehavior: 'Focus is always visible; the popup button is the next stop and Alt+Down opens the calendar.',
  attributes: {
    label: 'Start date',
    value: '2024-02-29',
    lang: 'es-CO',
  },
});
