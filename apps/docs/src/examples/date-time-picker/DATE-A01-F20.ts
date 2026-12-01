import { pickerExample, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F20',
  title: 'Reference date for partial values',
  description:
    'When only a time is typed, the missing date comes from referenceDate (or from the current time when none is set).',
  expectedBehavior:
    'With an empty picker, typing only a time fills the date from referenceDate. Entered segments are never overridden. Once the picker has a value, the date comes from that value and referenceDate is ignored.',
  controls: [text('reference', 'referenceDate', '2020-06-01T08:00:00Z')],
  api: [
    {
      kind: 'Property',
      name: 'referenceDate',
      type: 'Date | number',
      description: 'Source of the missing segments of an empty picker.',
    },
  ],
  attributes: [],
  props: (v) => ({
    referenceDate: new Date(String(v.reference)),
    valueType: 'iso',
  }),
  setup(h) {
    h.button('Enter "14:05" using the reference date', () => {
      h.el.enterParts({ hour: 14, minute: 5, second: 0, millisecond: 0 });
    });
    h.button('Clear', () => void h.el.clear());
  },
});
