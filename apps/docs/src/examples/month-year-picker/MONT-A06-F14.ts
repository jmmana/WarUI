import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F14',
  'Disabled reason feedback (tooltip and aria-describedby)',
  'Links constrained cells to a human-readable reason tooltip via aria-describedby, dismissible with Escape.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.showDisabledReason = true;
      s.blackoutPeriods = [{ from: '2025-03', to: '2025-03', label: 'Migration freeze' }];
      s.show();
      await s.updateComplete;
    },
    code: `picker.showDisabledReason = true; picker.blackoutPeriods = [{ from: '2025-03', to: '2025-03', label: 'Migration freeze' }];`,
  },
);
