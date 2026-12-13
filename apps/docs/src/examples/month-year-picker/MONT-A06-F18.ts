import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F18',
  'Initial or programmatic value that violates constraints',
  'Preserves out-of-range initial/programmatic values without silent mutation, exposes validate(), and marks the cell invalid-selected.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2021;
      s.min = '2022-01';
      s.value = '2021-03';
      s.show();
      await s.updateComplete;
      demo.button('validate()', () => {
        const res = s.validate();
        log(`valid=${String(res.valid)} code=${String(res.code)}`);
      });
    },
    code: `picker.min = '2022-01'; picker.value = '2021-03'; picker.validate();`,
  },
);
