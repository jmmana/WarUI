import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F07',
  'Max-reached policy: block or replace oldest',
  'Configures maxBehavior (block, replace-oldest, replace-newest) evicting by selection time in a single atomic change event.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.maxSelections = 2;
      s.maxBehavior = 'replace-oldest';
      s.show();
      await s.updateComplete;
      demo.button('Pick Jun, Feb, then Sep', async () => {
        s.selectValues(['2025-06']);
        s.selectValues(['2025-02']);
        s.selectValues(['2025-09']);
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.maxSelections = 2;
picker.maxBehavior = 'replace-oldest';`,
  },
);
