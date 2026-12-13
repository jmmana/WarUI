import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F25',
  'Imperative selection API',
  'Exposes synchronous, idempotent getSelection(), selectValues(), deselectValues(), and toggleValues() with force and silent flags.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.maxSelections = 2;
      s.show();
      await s.updateComplete;
      demo.button('Call selectValues(["2025-01","2025-02","2025-03"])', async () => {
        const res = s.selectValues(['2025-01', '2025-02', '2025-03']);
        await s.updateComplete;
        log(JSON.stringify(res));
      });
    },
    code: `const res = picker.selectValues(['2025-01', '2025-02', '2025-03']);
// res = { selection: [...], rejected: [...] }`,
  },
);
