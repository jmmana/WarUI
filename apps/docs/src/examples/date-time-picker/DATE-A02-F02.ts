import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F02',
  title: 'Time mode',
  description:
    'Only time columns are shown; no calendar. The value keeps a date anchor so it round-trips.',
  expectedBehavior:
    'The popup shows hour and minute columns and no day grid. Picking a time changes only the time portion of the value; the raw value shows the anchor date unchanged. Midnight is 12:00 AM in h12 and 00:00 in h23.',
  controls: [
    select('hourCycle', 'hourCycle', 'auto', ['auto', 'h12', 'h23']),
    select('locale', 'locale', 'en-US', ['en-US', 'de-DE']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'time'",
      description: 'Shows time selection only.',
    },
    {
      kind: 'Property',
      name: 'hourCycle',
      type: "'h12' | 'h23'",
      description: '12 or 24 hour clock; unset follows the locale.',
    },
    {
      kind: 'Property',
      name: 'referenceDate',
      type: 'Date | number',
      description: 'Anchor date used while the picker is empty.',
    },
  ],
  attributes: [['mode', 'time']],
  props: (v) => ({
    mode: 'time',
    valueType: 'date',
    locale: v.locale,
    hourCycle: v.hourCycle === 'auto' ? undefined : v.hourCycle,
    defaultValue: new Date('2024-03-15T09:00:00Z'),
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
    h.button('Set 07:30', () => {
      h.el.enterParts({ hour: 7, minute: 30 });
    });
  },
});
