import { datePickerExample } from '../../lib/date-pickers-example.js';

export default datePickerExample({
  featureId: 'TIME-A02-F14',
  tag: 'war-time-picker',
  title: 'Free typing',
  description: 'Times are read however people write them: 9, 930, 21h30 or 9p.',
  expectedBehavior: 'Type 930p and leave the field: it shows the time on the clock of the language.',
  attributes: {
    label: 'Meeting time',
    lang: 'en-US',
  },
});
