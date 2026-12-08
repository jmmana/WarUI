import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F12',
  'Matching trigger and panel sizes',
  'The list takes the width of a wide trigger.',
  {
    attributes: [['match-width', true]],
    setup: ({ drop, button, el }) => {
      drop.append(
        el('button', 'A very wide dropdown trigger button', {
          slot: 'trigger',
          style: 'inline-size:20rem',
        }),
      );
    },
    code: "drop.append(el('button', 'A very wide dropdown trigger button', { slot: 'trigger', style: 'inline-size:20rem' }));",
  },
);
