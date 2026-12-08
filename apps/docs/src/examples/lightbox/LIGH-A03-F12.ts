import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F12',
  'Comparison of two slides',
  'Two slides show side by side.',
  {
    setup: ({ s, button }) => {
      s.toolbarItems = ['compare'];
      button('Compare 1 and 3', () => {
        s.comparePair = [0, 2];
        s.compare = true;
        s.open();
      });
      button('Single view', () => {
        s.compare = false;
      });
    },
    code: "s.toolbarItems = ['compare'];\nbutton('Compare 1 and 3', () => { s.comparePair = [0, 2]; s.compare = true; s.open(); });\nbutton('Single view', () => { s.compare = false; });",
  },
);
