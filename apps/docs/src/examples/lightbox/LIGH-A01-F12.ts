import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F12',
  'Responsive layout',
  'The layout adapts to the space and its padding.',
  {
    attributes: [
      ['mode', 'dock'],
      ['info-panel', true],
      ['thumbnails', true],
    ],
    setup: ({ s, button }) => {
      button('Open wide', () => {
        s.style.setProperty('--war-lightbox-width', '48rem');
        s.open();
      });
      button('Narrow', () => {
        s.style.setProperty('--war-lightbox-width', '20rem');
        s.open();
      });
      button('Padding 2rem', () => {
        s.padding = '2rem';
      });
    },
    code: "button('Open wide', () => { s.style.setProperty('--war-lightbox-width', '48rem'); s.open(); });\nbutton('Narrow', () => { s.style.setProperty('--war-lightbox-width', '20rem'); s.open(); });\nbutton('Padding 2rem', () => { s.padding = '2rem'; });",
  },
);
