import {
  pickerExample,
  pressSegment,
  select,
  typeSegments,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F14',
  title: '12-hour clock and AM/PM segment typing',
  description:
    'In a 12-hour format typing a or p sets the period and the arrows toggle it.',
  expectedBehavior:
    'Typing a or p sets AM or PM; ArrowUp and ArrowDown toggle it. The readout shows the 24-hour value.',
  controls: [
    select('hourCycle', 'hourCycle', 'h12', ['h12', 'h23']),
    select('locale', 'locale', 'en-US', ['en-US', 'en-GB']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'hourCycle',
      type: "'h12' | 'h23'",
      description: 'Clock style.',
    },
    {
      kind: 'Property',
      name: 'format',
      type: 'string',
      description: 'Pattern with hh and a for 12-hour.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['hour-cycle', 'h12'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    inputMode: 'segments',
    locale: v.locale,
    hourCycle: v.hourCycle,
    defaultValue: new Date('2025-03-14T09:30:00Z'),
  }),
  setup(h, v) {
    h.button('Focus AM/PM and type p', () => {
      h.el.focusSegment('period');
      void h.el.updateComplete.then(() => {
        typeSegments(h.el, 'p');
      });
    });
    h.button('ArrowUp on AM/PM', () => {
      pressSegment(h.el, 'period', 'ArrowUp');
    });
  },
  describe: (h) => 'format = ' + h.el.getEffectiveFormat(),
});
