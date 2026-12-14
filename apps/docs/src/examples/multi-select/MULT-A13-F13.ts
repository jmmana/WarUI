import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F13',
  'Touch tag reordering with long-press pickup',
  'A touch hold of touchReorderDelay lifts a tag; liftTag is the same pickup by API for a Reorder button.',
  [
    ['reorderable', ''],
    ['touchReorderDelay', '400'],
  ],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
      f.value = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
    },
    actions: [
      ['Lift first tag', (f) => ({ lifted: f.liftTag(0), at: f.touchLifted })],
      [
        'Cancel pickup',
        (f) => ({ ok: f.dropLifted(undefined, false), value: f.value }),
      ],
    ],
  },
);
