import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F02',
  'Toggle a month on and off by clicking',
  'Toggles individual months independently with a non-colour checkmark indicator and configurable toggleOnReselect.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.defaultMultiValue = ['2025-02', '2025-05'];
      s.toggleOnReselect = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle Feb 2025', async () => {
        s.toggleValues(['2025-02']);
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.toggleOnReselect = true;`,
  },
);
