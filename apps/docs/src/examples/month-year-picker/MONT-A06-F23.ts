import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { LOCALE_TEXTS, renderCheckbox, renderSelect, syncLiveLog } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F23',
  'Screen-reader availability summaries',
  'A polite summary counts the months that can be chosen, once paging stops.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.inline = true;
      s.min = '2024-03';
      s.readOnlyPeriods = ['2025-01'];
      s.blackoutPeriods = ['2025-07'];
      renderCheckbox(demo, 'announceAvailability', true, (checked) => {
        s.announceAvailability = checked;
      });
      renderSelect(demo, 'Locale', ['en', 'es'], (value) => {
        s.locale = value;
        s.localeText = LOCALE_TEXTS[value]!;
      });
      syncLiveLog(demo);
    },
    code: `picker.announceAvailability = true;
picker.localeText = { availabilitySummary: '{year}: {available} of {total} months available',
  availabilitySummaryForms: { one: '{year}: one month available' } };`,
  },
);
