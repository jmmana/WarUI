import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F05',
  'Drill-down zoom-in on cell selection',
  'Drills down from decade -> year -> month without mutating value until reaching selectionView.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'decade';
      s.selectionView = 'month';
      s.viewYear = 2025;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker start-view="decade" selection-view="month"></war-month-year-picker>`,
  },
);
