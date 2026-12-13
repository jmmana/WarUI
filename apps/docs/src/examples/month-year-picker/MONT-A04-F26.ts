import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F26',
  'Interruptible and Queued Transitions',
  'Configures how rapid view changes during an active transition are handled: cancel (fast-forward), queue, or ignore.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.transition = 'fade';
      s.transitionDuration = 180;
      s.interruptPolicy = 'cancel';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker transition="fade" interrupt-policy="cancel"></war-month-year-picker>`,
  },
);
