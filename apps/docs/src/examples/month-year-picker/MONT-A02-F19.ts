import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F19',
  'Screen-reader range announcements',
  'Publishes deduplicated range announcements to a single polite live region using customizable {start}, {end}, and {length} templates.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.announcements = {
        commit: 'Chosen {start} to {end} ({length} months)',
      };
      s.show();
      await s.updateComplete;
      demo.button('Commit Feb–May 2025', async () => {
        s.setRange({
          start: { year: 2025, month: 2 },
          end: { year: 2025, month: 5 },
        });
        await s.updateComplete;
        const live = s.shadowRoot?.querySelector('[aria-live="polite"]');
        log(live?.textContent?.trim());
      });
    },
    code: `picker.announcements = {
  commit: 'Chosen {start} to {end} ({length} months)',
};`,
  },
);
