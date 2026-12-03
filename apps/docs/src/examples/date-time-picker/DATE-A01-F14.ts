import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F14',
  title: 'Time zone of the stored value',
  description:
    'The wall time the user sees is converted from the chosen time zone to an instant; DST gaps and overlaps are resolved by documented rules.',
  expectedBehavior:
    'Typing a wall time stores the instant for that wall time in the selected zone. Changing the zone never emits. A time inside a spring-forward gap moves forward by the gap length (02:30 becomes 03:30). A time that occurs twice takes the earlier offset by default or the later one when configured.',
  controls: [
    select('timeZone', 'time-zone', 'America/New_York', [
      'UTC',
      'America/New_York',
      'Europe/Madrid',
      'Asia/Tokyo',
      'Asia/Kolkata',
    ]),
    select('overlap', 'overlap', 'earlier', ['earlier', 'later']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'timeZone',
      type: 'string',
      description: 'IANA zone, UTC or local.',
    },
    {
      kind: 'Property',
      name: 'overlap',
      type: "'earlier' | 'later'",
      description: 'Which occurrence of a repeated wall time to use.',
    },
  ],
  attributes: [
    ['value-type', 'iso'],
    ['time-zone', 'America/New_York'],
  ],
  props: (v) => ({
    valueType: 'iso',
    isoFormat: 'offset',
    isoPrecision: 'minute',
    timeZone: v.timeZone,
    overlap: v.overlap,
  }),
  setup(h) {
    const type = (text: string) => () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (!input) return;
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    h.button(
      'Type 2024-03-10 02:30 (gap in New York)',
      type('2024-03-10 02:30'),
    );
    h.button(
      'Type 2024-11-03 01:30 (repeated in New York)',
      type('2024-11-03 01:30'),
    );
    h.button('Type 2024-07-01 12:00', type('2024-07-01 12:00'));
  },
});
