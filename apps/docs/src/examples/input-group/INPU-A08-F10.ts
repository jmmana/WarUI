import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F10',
  'Custom templates and slots',
  'Slots replace the tooltip and the empty message.',
  {
    attributes: [
      ['label', 'Tags'],
      ['pattern', 'tags'],
      ['tooltip', 'Default tip'],
    ],
    setup: ({ g, el }) => {
      g.append(
        el('strong', 'Custom tooltip', { slot: 'tooltip' }),
        el('em', '🏷 No tags yet, type one', { slot: 'empty' }),
      );
    },
    code: "g.append(el('strong', 'Custom tooltip', { slot: 'tooltip' }), el('em', '\ud83c\udff7 No tags yet, type one', { slot: 'empty' }));",
  },
);
