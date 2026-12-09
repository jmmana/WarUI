import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F08',
  'Print and export behaviour',
  'In print the full list is shown without buttons, or hidden.',
  {
    setup: ({ d, button }) => {
      d.copyLink = true;
      d.backToTop = true;
      button('Print this page', () => window.print());
      button('Hide when printing', () => {
        d.printMode = 'hide';
      });
    },
    code: "d.copyLink = true;\nd.backToTop = true;\nbutton('Print this page', () => window.print());\nbutton('Hide when printing', () => { d.printMode = 'hide'; });",
  },
);
