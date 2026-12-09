import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F02',
  'Translatable strings',
  'messages replaces the built-in texts.',
  {
    setup: ({ d, button }) => {
      d.backToTop = true;
      d.messages = { top: 'Nach oben', empty: 'Keine Abschnitte' };
      button('Empty', () => {
        d.items = [];
      });
    },
    code: "d.backToTop = true;\nd.messages = { top: 'Nach oben', empty: 'Keine Abschnitte' };\nbutton('Empty', () => { d.items = []; });",
  },
);
