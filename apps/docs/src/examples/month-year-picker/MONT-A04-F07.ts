import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F07',
  'Configurable Start View',
  'Opens in startView (clamped to deepestView..topmostView) centered on the current value or today.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.startView = 'year';
      s.defaultValue = '2031-05';
      s.show();
      await s.updateComplete;
      demo.button('Reopen in startView', async () => {
        s.hide();
        s.show();
        await s.updateComplete;
        log(`view=${s.getView()}, year=${s.viewYear}`);
      });
    },
    code: `picker.startView = 'year';
picker.defaultValue = '2031-05';`,
  },
);
