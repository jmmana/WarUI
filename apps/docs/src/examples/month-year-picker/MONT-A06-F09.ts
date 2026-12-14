import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F09',
  'Derived year disabling when all months are unavailable',
  'Automatically disables visible year cells when all 12 months are unavailable across min/max, callbacks, blackouts, and read-only rules.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'year';
      s.viewYear = 2023;
      s.deriveYearDisabled = true;
      s.isMonthDisabled = ({ year }) => year === 2023;
      s.show();
      await s.updateComplete;
    },
    code: `picker.deriveYearDisabled = true; picker.isMonthDisabled = ({ year }) => year === 2023;`,
  },
);
