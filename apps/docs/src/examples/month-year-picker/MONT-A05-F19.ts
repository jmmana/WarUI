import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F19',
  'Navigation transitions and reduced motion',
  'Animates page and zoom transitions with slide or fade and automatically disables motion when reduced motion is active.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.animation = 'slide';
      s.animationDuration = 200;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker animation="slide" animation-duration="200"></war-month-year-picker>`,
  },
);
