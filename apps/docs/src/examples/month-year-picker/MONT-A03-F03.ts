import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F03',
  'Multiple year selection',
  'Selects multiple non-contiguous years across paged year grids with no month component in the emitted values.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.granularity = 'year';
      s.yearsPerPage = 12;
      s.show();
      await s.updateComplete;
      demo.button('Select 2024, 2026, 2030', async () => {
        s.selectValues(['2024', '2026', '2030']);
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.granularity = 'year';
picker.selectValues(['2024', '2026', '2030']);`,
  },
);
