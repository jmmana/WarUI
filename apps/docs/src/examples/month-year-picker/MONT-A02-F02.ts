import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F02',
  'Year range selection',
  'Selects whole-year ranges with start normalized to January and end normalized to December.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.granularity = 'year';
      s.yearsPerPage = 12;
      s.show();
      await s.updateComplete;
      demo.button('Select 2020–2025', async () => {
        s.setRange({
          start: { year: 2020, month: 1 },
          end: { year: 2025, month: 12 },
        });
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.granularity = 'year';`,
  },
);
