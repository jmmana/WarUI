import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F17',
  'Modifier-key selection model (additive vs replace)',
  'Supports desktop modifier-key selection where plain clicks replace and Cmd/Ctrl clicks add/toggle.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.selectionModel = 'modifier';
      s.defaultMultiValue = ['2025-01', '2025-03'];
      s.show();
      await s.updateComplete;
      demo.button('Toggle toggle/modifier model', async () => {
        s.selectionModel =
          s.selectionModel === 'modifier' ? 'toggle' : 'modifier';
        await s.updateComplete;
        log(`selectionModel=${s.selectionModel}`);
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.selectionModel = 'modifier';`,
  },
);
