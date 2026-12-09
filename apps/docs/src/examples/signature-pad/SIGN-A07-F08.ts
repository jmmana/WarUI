import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F08',
  'Tooltips and hover content',
  'The toolbar buttons are named; the key list is shown on request.',
  {
    setup: ({ s, button }) => {
      button('Show keys', () => {
        s.showKeymap = !s.showKeymap;
      });
    },
    code: "button('Show keys', () => { s.showKeymap = !s.showKeymap; });",
  },
);
