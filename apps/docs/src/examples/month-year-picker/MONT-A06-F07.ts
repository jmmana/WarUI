import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderCheckbox, renderSelect } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F07',
  'isMonthDisabled callback',
  'A callback decides each month not already blocked by the limits, and may give the reason.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.inline = true;
      let rule = 'odd months';
      let isWithReason = false;
      const sync = (): void => {
        s.isMonthDisabled = ({ month }) => {
          const isBlocked =
            rule === 'odd months' ? month % 2 === 1 : rule === 'quarter-end only' ? month % 3 !== 0 : month === 8;
          return isBlocked && isWithReason ? { disabled: true, reason: `Rule: ${rule}` } : isBlocked;
        };
      };
      renderSelect(demo, 'Rule', ['odd months', 'quarter-end only', 'custom: August'], (value) => {
        rule = value;
        sync();
      });
      renderCheckbox(demo, 'Return a reason object', false, (checked) => {
        isWithReason = checked;
        sync();
      });
      s.disabledReason = ({ month }) => `Month ${month} is closed`;
    },
    code: `// Keep the callback fast, or cache by period; change constraintKey when its data changes.
picker.isMonthDisabled = ({ month }, { view, min, max }) => ({ disabled: month % 2 === 1, reason: 'Odd month' });
picker.disabledReason = ({ month }) => 'Month ' + month + ' is closed'; // when the callback returns plain true`,
  },
);
