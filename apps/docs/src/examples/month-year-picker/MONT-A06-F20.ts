import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F20',
  'Constraints depending on non-date fields',
  'Passes constraintContext and constraintKey into callbacks so external form fields dynamically update available months.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.constraintContext = { plan: 'standard' };
      s.constraintKey = 'standard';
      s.isMonthDisabled = ({ month }, ctx) => {
        const plan = (ctx.constraintContext as { plan?: string } | undefined)?.plan;
        return plan === 'seasonal' && (month < 4 || month > 9)
          ? { disabled: true, reason: 'Seasonal plan: Apr–Sep only' }
          : false;
      };
      s.show();
      await s.updateComplete;
      demo.button('Switch to Seasonal plan', async () => {
        s.constraintContext = { plan: 'seasonal' };
        s.constraintKey = 'seasonal';
        await s.updateComplete;
        log('plan=seasonal');
      });
    },
    code: `picker.constraintContext = { plan: 'seasonal' }; picker.constraintKey = 'seasonal';`,
  },
);
