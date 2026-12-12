import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F23',
  'Span step (quarter/half-year snapping)',
  'Snaps range endpoints to step blocks (e.g. 3 for quarters, 6 for half-years) shifted by stepAnchorMonth.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.spanStep = 3;
      s.stepAnchorMonth = 4;
      s.show();
      await s.updateComplete;
      demo.button('Snap May 2025 to fiscal quarter', async () => {
        s.setRange({
          start: { year: 2025, month: 5 },
          end: { year: 2025, month: 5 },
        });
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.spanStep = 3;
picker.stepAnchorMonth = 4;`,
  },
);
