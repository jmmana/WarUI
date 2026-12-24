import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderInput, renderPeriodEditor, renderSelect, syncLiveLog } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F26',
  'Runtime constraint updates',
  'Constraints change while the picker stays open: the change is reported, announced once and the value kept or cleared.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.inline = true;
      s.defaultValue = '2025-07';
      s.onConstraintsChange = ({ added, removed }) => log(`blocked ${added.join(',') || '-'} freed ${removed.join(',') || '-'}`);
      s.onValidationError = ({ reason }) => log(`invalid: ${reason}`);
      renderPeriodEditor(demo, 'Add blackout', [], (periods) => {
        s.blackoutPeriods = periods;
      });
      renderInput(demo, 'min', 'text', '2025-01', (value) => {
        s.min = value;
      });
      renderInput(demo, 'max', 'text', '2025-12', (value) => {
        s.max = value;
      });
      renderSelect(demo, 'reconcilePolicy', ['markInvalid', 'clear'], (value) => {
        s.reconcilePolicy = value as 'markInvalid' | 'clear';
      });
      syncLiveLog(demo);
    },
    code: `picker.blackoutPeriods = ['2025-07'];
picker.onConstraintsChange = ({ added, removed }) => console.log(added, removed);
picker.reconcilePolicy = 'clear';`,
  },
);
