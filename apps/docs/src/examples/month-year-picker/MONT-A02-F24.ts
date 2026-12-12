import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F24',
  'Drag-to-select and touch range selection',
  'Supports pointer drag selection across cells with live preview, span limit checks, and tap fallback to two-click mode.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.dragSelection = true;
      s.panels = 2;
      s.show();
      await s.updateComplete;
      demo.button('Toggle dragSelection', async () => {
        s.dragSelection = !s.dragSelection;
        await s.updateComplete;
        log(`dragSelection=${String(s.dragSelection)}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.dragSelection = true;`,
  },
);
