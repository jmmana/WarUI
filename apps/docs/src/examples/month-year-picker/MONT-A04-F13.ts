import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F13',
  'Transition Timing and Reduced Motion',
  'Respects transitionDuration=0 and reduced-motion preferences by swapping views instantaneously without animation.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.transition = 'zoom';
      s.transitionDuration = 0;
      s.respectReducedMotion = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle reduced motion', async () => {
        s.motion = s.motion === 'reduce' ? 'auto' : 'reduce';
        await s.updateComplete;
        log(`motion=${s.motion}`);
      });
    },
    code: `picker.transition = 'zoom';
picker.transitionDuration = 0;
picker.respectReducedMotion = true;`,
  },
);
