import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F16',
  'Programmatic Navigation Methods',
  'Provides promise-returning setView(), drillUp(), drillDown(), navigateTo() with min/max clamping, and focusCell().',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.minPeriod = '2022-01';
      s.maxPeriod = '2026-12';
      s.show();
      await s.updateComplete;
      demo.button('navigateTo(2030)', async () => {
        const res = await s.navigateTo({ year: 2030, month: 6 });
        await s.updateComplete;
        log(JSON.stringify(res));
      });
    },
    code: `const res = await picker.navigateTo({ year: 2030, month: 6 });
// { year: 2026, month: 12, clamped: true }`,
  },
);
