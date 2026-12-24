import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderCheckbox, renderPeriodEditor } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F13',
  'Read-only periods',
  'Read-only months stay focusable and are described as read-only; activating one reports it and changes nothing.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.inline = true;
      let isLogging = true;
      s.onReadOnlyActivate = ({ key, reason }) => {
        if (isLogging) log(`read-only ${key}: ${reason}`);
      };
      s.isMonthReadOnly = ({ month }) => (month === 3 ? { readOnly: true, reason: 'Books closed' } : false);
      renderPeriodEditor(demo, 'Add read-only', ['2025-01', '2025-02'], (periods) => {
        s.readOnlyPeriods = periods;
      });
      renderCheckbox(demo, 'Log activation', true, (checked) => {
        isLogging = checked;
      });
    },
    code: `picker.readOnlyPeriods = ['2025-01', '2025-02'];
picker.onReadOnlyActivate = ({ key, reason }) => console.log(key, reason);`,
  },
);
