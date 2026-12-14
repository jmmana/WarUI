import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F24',
  'Linked or independent panels in range mode',
  'Allows range-mode panels to navigate independently (linkedPanels=false) and realigns right panel to left + 1 when re-linked.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.selectionMode = 'range';
      s.panels = 2;
      s.linkedPanels = false;
      s.viewYear = 2025;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker selection-mode="range" panels="2" .linkedPanels=${false}></war-month-year-picker>`,
  },
);
