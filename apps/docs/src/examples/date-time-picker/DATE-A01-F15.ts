import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F15',
  title: 'Plain date and plain time values (no zone shift)',
  description:
    'Plain values are calendar dates or clock times without a zone. They never shift when the time zone changes.',
  expectedBehavior:
    'In date mode the value is YYYY-MM-DD; in time mode it is HH:mm[:ss[.SSS]]. Changing the time zone leaves the value unchanged. Asking for a Date from a plain date gives local midnight.',
  controls: [
    select('mode', 'mode', 'date', ['date', 'time']),
    select('timeZone', 'time-zone', 'UTC', [
      'UTC',
      'Pacific/Auckland',
      'America/Los_Angeles',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'plainValues',
      type: 'boolean',
      description: 'Emit zone-free plain values for the mode.',
    },
    {
      kind: 'Property',
      name: 'mode',
      type: "'date' | 'time' | 'datetime'",
      description: 'What the picker edits.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['plain-values', true],
  ],
  props: (v) => ({
    plainValues: true,
    mode: v.mode,
    timeZone: v.timeZone,
    defaultValue: v.mode === 'time' ? '09:05' : '2024-03-15',
  }),
  setup(h) {
    h.note(
      'Check',
      'switch the time zone: the displayed value and the emitted string do not change',
    );
  },
});
