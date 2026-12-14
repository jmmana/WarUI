import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F12',
  'Animated vs Instant View Transitions',
  'Switches between instant ("none") and animated ("fade", "zoom") view transitions emitting war-transition-start and war-transition-end.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.transition = 'zoom';
      s.transitionDuration = 20;
      s.show();
      await s.updateComplete;
      demo.button('Drill up with zoom', async () => {
        await s.drillUp();
        await s.updateComplete;
        log(`view=${s.getView()}`);
      });
    },
    code: `picker.transition = 'zoom';
await picker.drillUp();`,
  },
);
