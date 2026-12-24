import { datePickerExample } from '../../lib/date-pickers-example.js';
import { timeModeDemos } from '../../lib/datepicker-demos-time-mode.js';

export default datePickerExample({
  featureId: 'DATE-A07-F13',
  tag: 'war-date-picker',
  ...timeModeDemos['DATE-A07-F13']!,
});
