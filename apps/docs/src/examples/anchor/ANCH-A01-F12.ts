import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F12',
  'Copy link to section',
  'copy-link adds a button that copies the address of the section.',
  {
    setup: ({ d, log, button }) => {
      d.copyLink = true;
      button('hrefOf("usage")', () => log(d.hrefOf('usage')));
    },
    code: "d.copyLink = true;\nbutton('hrefOf(\"usage\")', () => log(d.hrefOf('usage')));",
  },
);
