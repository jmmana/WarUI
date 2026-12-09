import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F08',
  'Flip on Collision',
  'Scroll the field to the bottom of the window: the list flips above when there is no room below.',
  [],
  {
    options: Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`),
    actions: [
      [
        'Open',
        (box) => {
          box.show();
        },
      ],
      [
        'Scroll field down',
        (box) => {
          box.scrollIntoView({ block: 'end' });
          box.show();
        },
      ],
    ],
  },
);
