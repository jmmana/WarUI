import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F01',
  title: 'Basic month day grid',
  description:
    'A seven-column grid of week rows under a header of weekday names.',
  expectedBehavior:
    'Every day of the month appears once, in the column of its weekday. Previous and next month buttons re-render the grid and goToMonth() jumps without changing the selection.',
  controls: [select('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP'])],
  api: [
    {
      kind: 'Method',
      name: 'goToMonth(year, month)',
      type: 'boolean',
      description: 'Shows a month without changing the selection.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({ mode: 'date', valueType: 'date', ...{ locale: v.locale } }),
  setup(h, v) {
    void v;
    h.el.show();
    h.button('goToMonth(2024, 2)', () => {
      h.el.goToMonth(2024, 2);
    });
    h.button('goToMonth(2023, 12)', () => {
      h.el.goToMonth(2023, 12);
    });
  },
});
