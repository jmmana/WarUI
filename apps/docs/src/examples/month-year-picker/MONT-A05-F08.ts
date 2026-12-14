import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F08',
  'Shortcut mode: navigate only or select',
  'Configures the This Month shortcut button to either only scroll the view ("navigate") or also commit the current month ("select").',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2010;
      s.showTodayButton = true;
      s.todayButtonMode = 'select';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker show-today-button today-button-mode="select"></war-month-year-picker>`,
  },
);
