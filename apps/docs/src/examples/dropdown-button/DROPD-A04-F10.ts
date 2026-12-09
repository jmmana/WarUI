import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F10',
  'Responsive behaviour',
  'On narrow screens the menu becomes a bottom sheet.',
  {
    setup: ({ d, button }) => {
      d.sheetBelow = 600;
      button('Force the sheet here', () => {
        d.sheetBelow = 100000;
        void d.show();
      });
    },
    code: "d.sheetBelow = 600;\nbutton('Force the sheet here', () => { d.sheetBelow = 100000; void d.show(); });",
  },
);
