import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F22',
  'Typed range input',
  'Renders synchronized start and end text inputs with format/bounds/span validation and open-ended support.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.showInputs = true;
      s.allowOpenEnd = true;
      s.show();
      await s.updateComplete;
      demo.button('Set 2025-02 to 2025-05', async () => {
        s.setRange({
          start: { year: 2025, month: 2 },
          end: { year: 2025, month: 5 },
        });
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.showInputs = true;`,
  },
);
