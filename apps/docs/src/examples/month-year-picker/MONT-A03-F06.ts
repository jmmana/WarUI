import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F06',
  'Maximum selection count',
  'Caps multi-selection at maxSelections, emitting war-max-reached and marking remaining cells as limit-disabled.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.maxSelections = 2;
      s.show();
      await s.updateComplete;
      demo.button('Try selecting 3 months', async () => {
        const res = s.selectValues(['2025-01', '2025-02', '2025-03']);
        await s.updateComplete;
        log(JSON.stringify(res));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.maxSelections = 2;`,
  },
);
