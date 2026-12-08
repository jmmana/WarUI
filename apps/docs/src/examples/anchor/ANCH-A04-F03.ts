import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F03',
  'Back-to-top companion',
  'back-to-top adds a quick way back.',
  {
    setup: ({ d, button }) => {
      d.backToTop = true;
      button('Go to the end first', () => {
        (d.container as HTMLElement).scrollTop = 100000;
      });
    },
    code: "d.backToTop = true;\nbutton('Go to the end first', () => { (d.container as HTMLElement).scrollTop = 100000; });",
  },
);
