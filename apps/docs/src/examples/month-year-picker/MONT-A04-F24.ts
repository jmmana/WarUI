import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F24',
  'View Reset on Reopen',
  'Controls whether reopening a popup picker resets to startView on the selected value or resumes the last visited view.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.value = '2025-04';
      s.reopenBehavior = 'resume';
      s.show();
      await s.updateComplete;
      demo.button('Toggle reopenBehavior', () => {
        s.reopenBehavior = s.reopenBehavior === 'reset' ? 'resume' : 'reset';
        log(`reopenBehavior=${s.reopenBehavior}`);
      });
    },
    code: `<war-month-year-picker value="2025-04" reopen-behavior="resume"></war-month-year-picker>`,
  },
);
