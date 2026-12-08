import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F04',
  'Controlled and uncontrolled state',
  'The list only asks to open; the host sets open.',
  {
    attributes: [['controlled', true]],
    setup: ({ drop, button }) => {
      button('Host: toggle open', () => {
        drop.open = !drop.open;
      });
    },
    code: "button('Host: toggle open', () => { drop.open = !drop.open; });",
  },
);
