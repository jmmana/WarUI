import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F06',
  'Collapsing to a menu on small screens',
  'Narrower than collapse-below, the list folds into a Contents disclosure.',
  {
    setup: ({ d, button }) => {
      d.collapseBelow = 200;
      button('Narrow', () => {
        d.style.inlineSize = '9rem';
      });
      button('Wide', () => {
        d.style.inlineSize = '13rem';
      });
    },
    code: "d.collapseBelow = 200;\nbutton('Narrow', () => { d.style.inlineSize = '9rem'; });\nbutton('Wide', () => { d.style.inlineSize = '13rem'; });",
  },
);
