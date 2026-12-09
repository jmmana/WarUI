import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F09',
  'High contrast and forced colours',
  'In forced colours, borders and buttons use system colours.',
  {
    setup: ({ s, button }) => {
      button('Preview forced colours', () => {
        s.forcedColors = s.forcedColors === 'active' ? 'auto' : 'active';
        s.open();
      });
    },
    code: "button('Preview forced colours', () => { s.forcedColors = s.forcedColors === 'active' ? 'auto' : 'active'; s.open(); });",
  },
);
