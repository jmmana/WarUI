import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F03',
  'Width matching and limits',
  'Match the trigger width or let the content decide.',
  {
    setup: ({ drop, button }) => {
      button('Match trigger', () => {
        drop.matchWidth = true;
        void drop.show();
      });
      button('Max 140 px', () => {
        drop.matchWidth = false;
        drop.maxWidth = 140;
        void drop.show();
      });
    },
    code: "button('Match trigger', () => { drop.matchWidth = true; void drop.show(); });\nbutton('Max 140 px', () => { drop.matchWidth = false; drop.maxWidth = 140; void drop.show(); });",
  },
);
