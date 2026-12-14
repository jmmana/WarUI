import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F20',
  'Cross-year selection with per-year indicators',
  'Displays per-year selection count badges and supports chronological wrap-around jumpToNextSelectedYear().',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.showYearSelectionBadges = true;
      s.defaultMultiValue = ['2024-11', '2025-02', '2025-08', '2026-01'];
      s.show();
      await s.updateComplete;
      demo.button('Jump to next selected year', async () => {
        const yr = s.jumpToNextSelectedYear();
        await s.updateComplete;
        log(`viewYear=${yr}`);
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.showYearSelectionBadges = true;
picker.jumpToNextSelectedYear();`,
  },
);
