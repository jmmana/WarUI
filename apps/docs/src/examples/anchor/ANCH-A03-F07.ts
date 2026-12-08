import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A03-F07",
  "Scrolling the list to the active item",
  "A long list scrolls itself to keep the active link visible.",
  {
    setup: ({ d, button }) => {
      d.followActive = true;
      d.style.setProperty('--war-anchor-max-height', '8rem');
      button('Go to Reference', () => d.scrollTo('reference'));
    },
    code: "d.followActive = true;\nd.style.setProperty('--war-anchor-max-height', '8rem');\nbutton('Go to Reference', () => d.scrollTo('reference'));",
  },
);
