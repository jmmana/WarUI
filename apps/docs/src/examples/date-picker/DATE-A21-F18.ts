import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A21-F18',
  tag: 'war-date-picker',
  title: 'Order of the events',
  description: 'war-before-change comes before the value changes and war-change after it.',
  expectedBehavior: 'Choose a day: the line under the field shows the new value. Cancel war-before-change to keep the old one.',
  attributes: {
    label: 'Date',
    value: '2024-03-15',
  },
  properties: {
    code: "picker.addEventListener('war-before-change', (event) => {\n    if (event.detail.value === '') event.preventDefault();\n  });",
    values: () => ({}),
  },
});
