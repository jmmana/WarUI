import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F17',
  'Bidirectional text isolation in tags',
  'Chip labels are wrapped in bdi so mixed-direction text cannot reorder neighbours.',
  [
    ['dir', 'rtl'],
    ['bidi-isolation', true],
  ],
  {
    setup: (f) => {
      f.options = ['Widget (v2)', 'שלום!', '+1 555 0100'];
      f.value = ['Widget (v2)', 'שלום!', '+1 555 0100'];
    },
    actions: [
      [
        'Toggle isolation',
        (f) => {
          f.bidiIsolation = !f.bidiIsolation;
          return { isolated: f.bidiIsolation };
        },
      ],
    ],
  },
);
