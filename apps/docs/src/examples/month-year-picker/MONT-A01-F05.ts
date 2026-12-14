import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F05',
  'Half-year selection',
  'Renders two half-year cells (H1 Jan–Jun and H2 Jul–Dec) with canonical ISO boundaries.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'half-year';
      s.viewYear = 2025;
      await s.updateComplete;
      demo.button('Select H2 2025', async () => {
        s.selectPeriod({ mode: 'half-year', year: 2025, half: 2 });
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.mode = 'half-year';
picker.selectPeriod({ mode: 'half-year', year: 2025, half: 2 });`,
  },
);
