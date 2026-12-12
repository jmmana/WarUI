import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F08',
  'Default mode per instance',
  'Sets initial mode once at mount via defaultMode without sharing state across instances.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.defaultMode = 'quarter';
      await s.updateComplete;
      const second = demo.make({ 'default-mode': 'year' });
      await second.updateComplete;
      demo.button('Inspect modes', () => {
        log(`first=${s.getMode()}, second=${second.getMode()}`);
      });
    },
    code: `<war-month-year-picker default-mode="quarter"></war-month-year-picker>
<war-month-year-picker default-mode="year"></war-month-year-picker>`,
  },
);
