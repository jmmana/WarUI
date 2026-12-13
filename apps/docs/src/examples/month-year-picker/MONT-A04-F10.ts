import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F10',
  'Previous/Next Paging Per View',
  'Pages each view by its natural span with customizable prevLabel/nextLabel, min/max disabling, and war-view-navigate payload.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.startView = 'year';
      s.yearsPerPage = 10;
      s.prevLabel = 'Previous decade';
      s.nextLabel = 'Next decade';
      s.show();
      await s.updateComplete;
      demo.button('Navigate next', async () => {
        const res = s.navigate(1);
        await s.updateComplete;
        log(JSON.stringify(res));
      });
    },
    code: `picker.prevLabel = 'Previous decade';
picker.nextLabel = 'Next decade';
picker.navigate(1);`,
  },
);
