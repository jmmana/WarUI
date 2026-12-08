import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A05-F07",
  "Pointer-free alternatives",
  "Everything a pointer does has a key: Tab, arrows and Enter.",
  {
    setup: ({ d, button }) => {
      d.collapsible = true;
      d.copyLink = true;
      button('Focus the list and use only the keyboard', () => d.focus());
    },
    code: "d.collapsible = true;\nd.copyLink = true;\nbutton('Focus the list and use only the keyboard', () => d.focus());",
  },
);
