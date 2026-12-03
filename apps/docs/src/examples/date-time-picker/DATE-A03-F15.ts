import {
  blurInput,
  pickerExample,
  select,
  text,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F15',
  title: 'Two-digit year interpretation',
  description:
    'Two-digit years expand by pivot, by a window around today, or are rejected.',
  expectedBehavior:
    'The readout shows the expanded year. With the pivot at 50, 49 is 2049 and 50 is 1950. Reject mode raises a parse error for two-digit years.',
  controls: [
    select('twoDigitYear', 'twoDigitYear', 'pivot', [
      'pivot',
      'window',
      'reject',
    ]),
    text('pivot', 'pivot', '50'),
    text('past', 'window: years back', '50'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'twoDigitYear',
      type: "'pivot' | 'window' | 'reject'",
      description: 'Strategy.',
    },
    {
      kind: 'Property',
      name: 'twoDigitYearPivot',
      type: 'number',
      description: 'Pivot for the pivot strategy.',
    },
    {
      kind: 'Property',
      name: 'yearWindow',
      type: '{ past?, future? }',
      description: 'Window for the window strategy.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['format', 'MM/dd/yy'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    format: 'MM/dd/yy',
    twoDigitYear: v.twoDigitYear,
    twoDigitYearPivot: Number(v.pivot),
    yearWindow: { past: Number(v.past) },
  }),
  setup(h, v) {
    for (const yy of ['49', '50', '24', '99'])
      h.button('Type 03/14/' + yy, () => {
        typeInto(h.el, '03/14/' + yy);
        blurInput(h.el);
      });
  },
});
