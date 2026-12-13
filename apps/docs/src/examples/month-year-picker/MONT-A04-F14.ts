import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F14',
  'Directional Slide on Paging',
  'Sets logical slide direction on paging, mirrored automatically in RTL and suppressed under reduced motion.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.pagingTransition = 'slide';
      s.show();
      await s.updateComplete;
      demo.button('Page next', async () => {
        s.navigate(1);
        await s.updateComplete;
        log(
          `dir=${s.dir || 'ltr'}, slide=${s.shadowRoot?.querySelector('.myp-grid')?.getAttribute('data-slide-dir')}`,
        );
      });
    },
    code: `picker.pagingTransition = 'slide';
picker.navigate(1);`,
  },
);
