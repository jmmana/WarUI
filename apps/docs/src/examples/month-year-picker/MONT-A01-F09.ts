import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F09',
  'Runtime mode switching via property and method',
  'Switches modes synchronously with setMode()/getMode() or bound mode property while keeping an open popup open.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      demo.button('Switch to Quarter', async () => {
        s.show();
        s.setMode('quarter');
        await s.updateComplete;
        log(`mode=${s.getMode()}`);
      });
      demo.button('Switch to Year', async () => {
        s.setMode('year');
        await s.updateComplete;
        log(`mode=${s.getMode()}`);
      });
    },
    code: `picker.setMode('quarter');
console.log(picker.getMode()); // 'quarter'`,
  },
);
