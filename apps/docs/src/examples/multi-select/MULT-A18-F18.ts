import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F18',
  'Bidi-safe truncation and tooltips',
  'tag-max-width cuts long labels with an ellipsis and keeps the full text in the tooltip.',
  [['tag-max-width', '120']],
  {
    setup: (f) => {
      f.options = ['A very long label that never fits in a chip', 'Short'];
      f.value = ['A very long label that never fits in a chip', 'Short'];
    },
    actions: [
      [
        'Narrow',
        (f) => {
          f.tagMaxWidth = 60;
        },
      ],
      [
        'Wide',
        (f) => {
          f.tagMaxWidth = 200;
        },
      ],
    ],
  },
);
