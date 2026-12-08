import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F11',
  'Touch and magnification',
  'Larger targets and sizes keep the viewer usable.',
  {
    setup: ({ s, button }) => {
      button('Large targets', () => {
        s.touchTargets = 'large';
        s.open();
      });
      button('Font x1.5', () => {
        s.fontScale = 1.5;
        s.open();
      });
      button('Large size', () => {
        s.size = 'lg';
        s.open();
      });
    },
    code: "button('Large targets', () => { s.touchTargets = 'large'; s.open(); });\nbutton('Font x1.5', () => { s.fontScale = 1.5; s.open(); });\nbutton('Large size', () => { s.size = 'lg'; s.open(); });",
  },
);
