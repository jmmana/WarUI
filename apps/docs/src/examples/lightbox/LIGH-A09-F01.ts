import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F01',
  'Right-to-left mirroring',
  'Right-to-left mirrors arrows, toolbar and keys.',
  {
    attributes: [
      ['mode', 'dock'],
      ['dir', 'rtl'],
      ['thumbnails', true],
      ['info-panel', true],
    ],
    setup: ({ s, button }) => {
      button('Open', () => s.open());
      button('Toggle direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
        s.requestUpdate();
      });
    },
    code: "button('Open', () => s.open());\nbutton('Toggle direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; s.requestUpdate(); });",
  },
);
