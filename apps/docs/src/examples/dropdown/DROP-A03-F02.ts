import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F02',
  'Automatic flip and shift',
  'Scroll the button to an edge: the list flips and shifts.',
  {
    attributes: [['placement', 'top-start']],
    setup: ({ drop, log, button }) => {
      button('Toggle flip and shift', () => {
        drop.flip = !drop.flip;
        drop.shift = !drop.shift;
        log(`flip ${drop.flip}`);
      });
    },
    code: "button('Toggle flip and shift', () => { drop.flip = !drop.flip; drop.shift = !drop.shift; log(`flip ${drop.flip}`); });",
  },
);
