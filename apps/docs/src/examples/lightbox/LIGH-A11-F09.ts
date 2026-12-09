import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F09',
  'Resize and container responsiveness',
  'A narrow viewer drops the side panel and thumbnails.',
  {
    attributes: [
      ['mode', 'dock'],
      ['thumbnails', true],
      ['info-panel', true],
      ['min-size', '480'],
    ],
    setup: ({ s, button }) => {
      button('Narrow', () => {
        s.style.setProperty('--war-lightbox-width', '20rem');
        s.open();
      });
      button('Wide', () => {
        s.style.setProperty('--war-lightbox-width', '44rem');
        s.open();
      });
    },
    code: "button('Narrow', () => { s.style.setProperty('--war-lightbox-width', '20rem'); s.open(); });\nbutton('Wide', () => { s.style.setProperty('--war-lightbox-width', '44rem'); s.open(); });",
  },
);
