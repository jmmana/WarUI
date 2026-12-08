import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F03',
  'High-contrast theme',
  'The high-contrast theme strengthens borders.',
  {
    setup: ({ s, button }) => {
      button('High contrast', () => {
        s.theme = 'high-contrast';
        s.open();
      });
    },
    code: "button('High contrast', () => { s.theme = 'high-contrast'; s.open(); });",
  },
);
