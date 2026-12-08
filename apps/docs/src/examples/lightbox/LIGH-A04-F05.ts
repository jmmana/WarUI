import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F05',
  'Rotation and flip',
  'The picture rotates and mirrors.',
  {
    setup: ({ s, button }) => {
      s.toolbarItems = ['rotate'];
      button('rotate()', () => {
        s.open();
        s.rotate();
      });
      button('Flip horizontal', () => s.flip('x'));
      button('Flip vertical', () => s.flip('y'));
    },
    code: "s.toolbarItems = ['rotate'];\nbutton('rotate()', () => { s.open(); s.rotate(); });\nbutton('Flip horizontal', () => s.flip('x'));\nbutton('Flip vertical', () => s.flip('y'));",
  },
);
