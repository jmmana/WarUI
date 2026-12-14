import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F25',
  'Wheel and swipe navigation in grid mode',
  'Opt-in mouse-wheel and touch-swipe paging in standard grid mode with debouncing and distance threshold, emitting navigate kind:"gesture".',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.wheelNavigation = true;
      s.swipeNavigation = true;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker wheel-navigation swipe-navigation></war-month-year-picker>`,
  },
);
