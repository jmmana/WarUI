import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F15',
  'Controlled View State',
  'Controls view and activePeriod independently from value, firing cancelable war-view-change before updating.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.view = 'month';
      s.activePeriod = { year: 2028 };
      s.show();
      await s.updateComplete;
      demo.button('Toggle controlled view', async () => {
        s.view = s.view === 'month' ? 'year' : 'month';
        await s.updateComplete;
        log(`view=${s.getView()}, year=${s.viewYear}`);
      });
    },
    code: `picker.view = 'year';
picker.activePeriod = { year: 2028 };`,
  },
);
