import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F11',
  'Blackout ranges',
  'Supports inclusive blackout ranges with custom labels across year boundaries.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.blackoutPeriods = [
        { from: '2025-06', to: '2025-09', label: 'Migration freeze' },
      ];
      s.show();
      await s.updateComplete;
    },
    code: `picker.blackoutPeriods = [{ from: '2025-06', to: '2025-09', label: 'Migration freeze' }];`,
  },
);
