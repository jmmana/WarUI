import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F08',
  'Empty, loading and invalid data states',
  'Empty, loading and invalid states show their content.',
  {
    attributes: [
      ['mode', 'dock'],
      ['empty-content', 'No photos yet'],
    ],
    setup: ({ s, button }) => {
      button('Empty', () => {
        s.loading = false;
        s.invalid = false;
        s.items = [];
        s.open();
      });
      button('Loading', () => {
        s.loading = true;
        s.open();
      });
      button('Invalid', () => {
        s.loading = false;
        s.invalid = true;
        s.open();
      });
    },
    code: "button('Empty', () => { s.loading = false; s.invalid = false; s.items = []; s.open(); });\nbutton('Loading', () => { s.loading = true; s.open(); });\nbutton('Invalid', () => { s.loading = false; s.invalid = true; s.open(); });",
  },
);
