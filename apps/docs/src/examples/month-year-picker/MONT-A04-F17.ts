import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F17',
  'Focus Continuity Across Drill Levels',
  'Remembers the focused child cell when drilling up and restores it on drill-down, emitting war-focus-change.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.rememberDrillFocus = true;
      s.show();
      await s.updateComplete;
      demo.button('Focus May, drill up & back down', async () => {
        s.focusCell(4);
        await s.drillUp();
        await s.drillDown(2025);
        await s.updateComplete;
        log('Restored focus to index 4 (May)');
      });
    },
    code: `picker.rememberDrillFocus = true;
picker.focusCell(4);
await picker.drillUp();
await picker.drillDown(2025);`,
  },
);
