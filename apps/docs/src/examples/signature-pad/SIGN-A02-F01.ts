import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F01',
  'Size and aspect ratio',
  'pad-width and pad-height set the shape; the pad fills its container.',
  {
    setup: ({ s, button }) => {
      button('Wide', () => {
        s.padWidth = 800;
        s.padHeight = 160;
      });
      button('Square', () => {
        s.padWidth = 300;
        s.padHeight = 300;
      });
      button('Narrow container', () => {
        s.style.maxInlineSize = '18rem';
      });
    },
    code: "button('Wide', () => { s.padWidth = 800; s.padHeight = 160; });\nbutton('Square', () => { s.padWidth = 300; s.padHeight = 300; });\nbutton('Narrow container', () => { s.style.maxInlineSize = '18rem'; });",
  },
);
