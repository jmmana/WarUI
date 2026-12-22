import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'DATE-A21-F24',
  tag: 'war-date-picker',
  title: 'Read-only field',
  description: 'show() and clear() do nothing while the value cannot be changed.',
  expectedBehavior: 'The calendar button is disabled and the text can be selected but not edited.',
  attributes: {
    label: 'Signed on',
    value: '2024-03-15',
    readonly: true,
  },
});
