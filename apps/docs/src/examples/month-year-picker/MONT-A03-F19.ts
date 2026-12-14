import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F19',
  'Disabled and locked values in multi-select',
  'Protects lockedValues from user removal while counting them toward min/max limits, allowing override only via force:true.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.defaultMultiValue = ['2025-01', '2025-02'];
      s.lockedValues = ['2025-01'];
      s.show();
      await s.updateComplete;
      demo.button('Try deselect locked vs force', async () => {
        const r1 = s.deselectValues(['2025-01']);
        const r2 = s.deselectValues(['2025-01'], { force: true });
        await s.updateComplete;
        log(`normal rejected=${r1.rejected.length}, force count=${r2.selection.length}`);
      });
    },
    code: `picker.lockedValues = ['2025-01'];
picker.deselectValues(['2025-01'], { force: true });`,
  },
);
