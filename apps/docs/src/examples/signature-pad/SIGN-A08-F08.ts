import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A08-F08',
  'Colour scales and categorical palettes',
  'swatches() returns colour-blind safe palettes.',
  {
    setup: ({ s, log, button }) => {
      button('Use palette colours', () => {
        s.palette = 'okabe-ito';
        s.colors = s.swatches(5).join(' ');
        log(s.colors);
      });
    },
    code: "button('Use palette colours', () => { s.palette = 'okabe-ito'; s.colors = s.swatches(5).join(' '); log(s.colors); });",
  },
);
