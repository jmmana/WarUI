import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { LOCALE_TEXTS, renderCheckbox, renderSelect } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F14',
  'Disabled reason feedback',
  'Every blocked month has a reason, described to assistive technology and shown on focus or hover; Escape closes it.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.inline = true;
      s.min = '2025-02';
      s.disablePast = true;
      s.referenceDate = '2025-03-15';
      s.blackoutPeriods = [{ from: '2025-07', to: '2025-08', label: 'Migration freeze' }];
      s.isMonthDisabled = ({ month }) => month === 11;
      s.disabledReason = 'Closed for stock count';
      renderCheckbox(demo, 'showDisabledReason', true, (checked) => {
        s.showDisabledReason = checked;
      });
      renderSelect(demo, 'Locale', ['en', 'es'], (value) => {
        s.locale = value;
        s.localeText = LOCALE_TEXTS[value]!;
      });
      renderCheckbox(demo, 'Custom renderReason', false, (checked) => {
        s.renderReason = checked ? (state) => `Blocked by ${state.reasons.map((r) => r.source).join(' and ')}` : null;
      });
    },
    code: `picker.disabledReason = 'Closed for stock count';
picker.renderReason = (state) => state.reasons.map((r) => r.text).join(', ');`,
  },
);
