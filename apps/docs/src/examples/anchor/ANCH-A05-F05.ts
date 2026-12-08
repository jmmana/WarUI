import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F05',
  'Data as text alternative',
  'describe() and text-alternative give the list as plain text.',
  {
    setup: ({ d, log, button }) => {
      button('describe()', () => log(d.describe()));
      button('Show text alternative', () => {
        d.textAlternative = true;
      });
    },
    code: "button('describe()', () => log(d.describe()));\nbutton('Show text alternative', () => { d.textAlternative = true; });",
  },
);
