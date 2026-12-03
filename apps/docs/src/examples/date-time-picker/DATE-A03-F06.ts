import {
  check,
  pickerExample,
  select,
  typeSegments,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F06',
  title: 'Auto-advance on segment completion',
  description:
    'Focus moves to the next segment once the typed digits are unambiguous.',
  expectedBehavior:
    'Typing 4 in the month advances at once; typing 1 waits for a second digit because 1x is possible. With autoAdvance off the user advances manually.',
  controls: [
    check('autoAdvance', 'autoAdvance', true),
    select('format', 'format', 'MM/dd/yyyy', [
      'MM/dd/yyyy',
      'dd/MM/yyyy',
      'yyyy-MM-dd',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'autoAdvance',
      type: 'boolean',
      description: 'Advance when the segment is complete.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['auto-advance', true],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputMode: 'segments',
    format: String(v.format),
    autoAdvance: v.autoAdvance,
  }),
  setup(h, v) {
    h.button('Type 4', () => {
      typeSegments(h.el, '4');
    });
    h.button('Type 1', () => {
      typeSegments(h.el, '1');
    });
    h.button('Type 12', () => {
      typeSegments(h.el, '12');
    });
  },
  describe: (h) => 'active segment = ' + String(h.el.activeSegment),
});
