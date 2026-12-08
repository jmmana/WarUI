import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F02',
  'Keyboard map',
  'Arrows, Home and End move between links; keymap adds keys.',
  {
    setup: ({ d, button }) => {
      d.keymap = { t: () => d.scrollTo('introduction') };
      button('Focus the list, then use the arrows or t', () => d.focus());
    },
    code: "d.keymap = { t: () => d.scrollTo('introduction') };\nbutton('Focus the list, then use the arrows or t', () => d.focus());",
  },
);
