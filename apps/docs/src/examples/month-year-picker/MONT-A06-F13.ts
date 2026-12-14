import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F13',
  'Read-only periods',
  'Marks periods as focusable, inspectable, and non-selectable with aria-readonly="true", lock icon cue, and war-readonly-activate.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.readOnlyPeriods = ['2025-01', '2025-02'];
      s.show();
      await s.updateComplete;
      s.addEventListener('war-readonly-activate', (e) => {
        const d = (e as CustomEvent<{ key: string; reason: string }>).detail;
        log(`readonly activate ${d.key}: ${d.reason}`);
      });
    },
    code: `picker.readOnlyPeriods = ['2025-01', '2025-02'];`,
  },
);
