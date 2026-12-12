import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F21',
  'Selection counter and live announcements',
  'Displays a live counter matching selection length and publishes i18n-overridable single announcements for bulk actions.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.showCounter = true;
      s.counterTemplate = '{count} months chosen';
      s.messages = { selectedCount: 'Now {count} selected' };
      s.show();
      await s.updateComplete;
      demo.button('Select all', async () => {
        s.selectAll();
        await s.updateComplete;
        log(s.shadowRoot?.querySelector('.myp-counter')?.textContent?.trim());
      });
    },
    code: `picker.showCounter = true;
picker.counterTemplate = '{count} months chosen';`,
  },
);
