import {
  pickerExample,
  pressSegment,
  select,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F08',
  title: 'Step increments for time segments',
  description:
    'Arrow keys move minutes and seconds by their step; off-step typed values are snapped on commit.',
  expectedBehavior:
    'With minuteStep 15 the arrows visit 00, 15, 30, 45. Typed off-step minutes snap on commit: nearest rounds, floor truncates, none keeps the typed value.',
  controls: [
    select('minuteStep', 'minuteStep', '15', ['1', '5', '10', '15', '30']),
    select('snapTypedToStep', 'snapTypedToStep', 'nearest', [
      'nearest',
      'floor',
      'none',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'minuteStep',
      type: 'number',
      description: 'Minute step.',
    },
    {
      kind: 'Property',
      name: 'secondStep',
      type: 'number',
      description: 'Second step.',
    },
    {
      kind: 'Property',
      name: 'snapTypedToStep',
      type: "'nearest' | 'floor' | 'none'",
      description: 'Snap policy for typed values.',
    },
  ],
  attributes: [
    ['mode', 'time'],
    ['minute-step', '15'],
  ],
  props: (v) => ({
    mode: 'time',
    valueType: 'date',
    inputMode: 'segments',
    format: 'HH:mm',
    minuteStep: Number(v.minuteStep),
    snapTypedToStep: v.snapTypedToStep,
    defaultValue: new Date('1970-01-01T09:00:00Z'),
  }),
  setup(h, v) {
    h.button('ArrowUp on minute', () => {
      pressSegment(h.el, 'minute', 'ArrowUp');
    });
    h.button('Type 09:22 (free text)', () => {
      h.el.inputMode = 'freeText';
      void h.el.updateComplete.then(() => {
        typeInto(h.el, '09:22');
      });
    });
  },
});
