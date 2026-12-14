import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F01',
  'Enable multiple month selection mode',
  'Enables multi-value selection at month granularity, keeping the popup open across clicks and reducing to the last entry when switching to single mode.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.show();
      await s.updateComplete;
      demo.button('Select Jan, Apr, Jul, Oct', async () => {
        s.selectValues(['2025-01', '2025-04', '2025-07', '2025-10']);
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.selectValues(['2025-01', '2025-04', '2025-07', '2025-10']);`,
  },
);
