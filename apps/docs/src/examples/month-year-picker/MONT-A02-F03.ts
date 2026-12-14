import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F03',
  'Hover preview of the span',
  'Highlights a live preview band while hovering or focusing cells after picking the start endpoint.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.rangeHoverPreview = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle rangeHoverPreview', async () => {
        s.rangeHoverPreview = !s.rangeHoverPreview;
        await s.updateComplete;
        log(`rangeHoverPreview=${String(s.rangeHoverPreview)}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.rangeHoverPreview = true;`,
  },
);
