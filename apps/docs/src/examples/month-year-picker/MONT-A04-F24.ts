import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F24',
  title: 'View Reset on Reopen',
  description:
    'Controls whether reopening a popup picker resets to startView on the selected value or resumes the last visited view.',
  props: {
    value: '2025-04',
    reopenBehavior: 'resume',
  },
});
