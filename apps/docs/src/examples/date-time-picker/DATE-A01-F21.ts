import { check, pickerExample, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F21',
  title: 'Default time applied on date selection',
  description:
    'Picking a date applies defaultTime when there is no earlier time, or when time preservation is off.',
  expectedBehavior:
    'The first date picked gets the defaultTime. Picking another date keeps the time when preserve-time-on-date-change is on and uses the defaultTime again when it is off. An invalid defaultTime falls back to 00:00 with a warning. The time respects precision and step.',
  controls: [
    text('defaultTime', 'defaultTime', '09:30'),
    check('preserve', 'preserve-time-on-date-change', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'defaultTime',
      type: "string ('HH:mm' | 'HH:mm:ss')",
      description: 'Time used when a date is picked without a prior time.',
    },
    {
      kind: 'Property',
      name: 'preserveTimeOnDateChange',
      type: 'boolean',
      description: 'Keep the current time when the date changes.',
    },
    {
      kind: 'Method',
      name: 'selectDate({ year, month, day })',
      type: '(date) => boolean',
      description: 'Picks a date as the user would.',
    },
  ],
  attributes: [['default-time', '09:30']],
  props: (v) => ({
    defaultTime: String(v.defaultTime),
    preserveTimeOnDateChange: v.preserve === true,
  }),
  setup(h) {
    h.button(
      'Pick 2024-05-01',
      () => void h.el.selectDate({ year: 2024, month: 5, day: 1 }),
    );
    h.button(
      'Pick 2024-05-02',
      () => void h.el.selectDate({ year: 2024, month: 5, day: 2 }),
    );
    h.button('Type time 15:45 on the current date', () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (!input) return;
      input.value = '2024-05-01 15:45';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  },
});
