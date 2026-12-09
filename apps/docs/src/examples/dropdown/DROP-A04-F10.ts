import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F10',
  'Recent and favourite items',
  'Favourites and recent choices move to the top.',
  {
    attributes: [
      ['recent', true],
      ['max-recent', '2'],
    ],
    setup: ({ drop }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.favorites = ['damson'];
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.favorites = ['damson'];",
  },
);
