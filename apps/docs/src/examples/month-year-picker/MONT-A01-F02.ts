import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F02',
  'Single year selection with decade paging',
  'Renders a paged year grid controlled by yearsPerPage with next/previous paging controls.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'year';
      s.yearsPerPage = 12;
      s.defaultValue = { mode: 'year', year: 2025 };
      await s.updateComplete;
      demo.button('Select 2028', async () => {
        s.selectPeriod({ mode: 'year', year: 2028 });
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.mode = 'year';
picker.yearsPerPage = 12;
picker.selectPeriod({ mode: 'year', year: 2028 });`,
  },
);
