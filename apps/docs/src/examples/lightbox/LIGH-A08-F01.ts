import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F01',
  'Design tokens',
  'Custom properties restyle the viewer live.',
  {
    setup: ({ s, button }) => {
      button('Round', () => {
        s.style.setProperty('--war-lightbox-radius', '1.5rem');
        s.open();
      });
      button('Wide gaps', () => {
        s.style.setProperty('--war-lightbox-gap', '1rem');
        s.open();
      });
    },
    code: "button('Round', () => { s.style.setProperty('--war-lightbox-radius', '1.5rem'); s.open(); });\nbutton('Wide gaps', () => { s.style.setProperty('--war-lightbox-gap', '1rem'); s.open(); });",
  },
);
