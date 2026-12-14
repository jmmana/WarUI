import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F23',
  'Multi-panel synchronized navigation',
  'Displays multiple consecutive year panels side-by-side with outer-edge nav buttons and configurable panelStep ("one" or "all").',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.panels = 2;
      s.panelStep = 'one';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker panels="2" panel-step="one"></war-month-year-picker>`,
  },
);
