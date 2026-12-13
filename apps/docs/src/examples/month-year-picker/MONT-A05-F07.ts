import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F07',
  'This Month shortcut button',
  'Renders a footer shortcut button (and programmatic goToToday()) that jumps back to the current month and emits navigate kind:"today".',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2009;
      s.showTodayButton = true;
      s.todayLabel = 'This month';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker show-today-button today-label="This month"></war-month-year-picker>`,
  },
);
