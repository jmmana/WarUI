import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F23',
  'Responsive compact strip',
  'Below compact-below pixels the strip shrinks to the active title and a menu.',
  {
    setup: ({ s, button }) => {
      button('Compact below 4000px', () => {
        s.compactBelow = 4000;
      });
      button('Never compact', () => {
        s.compactBelow = 0;
      });
    },
    code: "button('Compact below 4000px', () => { s.compactBelow = 4000; });\nbutton('Never compact', () => { s.compactBelow = 0; });",
  },
);
