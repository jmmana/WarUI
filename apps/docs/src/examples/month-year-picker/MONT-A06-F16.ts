import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderCheckbox, renderInput, renderPeriodEditor } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F16',
  'Typed input validation',
  'A typed period that is not allowed shows one error, linked to the input, until it is corrected.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.editable = true;
      s.inputMode = 'numeric';
      s.onValidationError = ({ code }) => log(`code: ${code}`);
      renderInput(demo, 'min', 'text', '2020-01', (value) => {
        s.min = value;
      });
      renderPeriodEditor(demo, 'Add blackout', ['2025-08'], (periods) => {
        s.blackoutPeriods = periods;
      });
      renderCheckbox(demo, 'Custom errorText', false, (checked) => {
        s.errorText = checked ? ({ code }) => `Choose another month (${code})` : null;
      });
    },
    code: `picker.editable = true; picker.inputMode = 'numeric';
picker.errorText = ({ code, reason }) => reason;
picker.onValidationError = ({ code }) => console.log(code); // beforeMin, blackout, ...`,
  },
);
