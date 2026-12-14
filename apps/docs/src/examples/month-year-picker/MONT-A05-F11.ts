import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F11',
  'Keyboard navigation shortcuts',
  'Supports PageUp/PageDown (step), Shift+PageUp/PageDown (fast jump), Ctrl+Up/Down (zoom), and custom keyBindings.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.keyboardNavigation = true;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker keyboard-navigation></war-month-year-picker>`,
  },
);
