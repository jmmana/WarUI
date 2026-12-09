import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F08',
  'Colour scales and categorical palettes',
  'swatches() returns colour-blind safe palettes.',
  {
    setup: ({ s, log, button }) => {
      button('Palette backgrounds', () => {
        s.palette = 'okabe-ito';
        s.background = s.swatches(5)[s.index + 1]!;
        log(s.swatches(5).join(' '));
      });
      button('Reset', () => {
        s.background = '';
      });
    },
    code: "button('Palette backgrounds', () => { s.palette = 'okabe-ito'; s.background = s.swatches(5)[s.index + 1]!; log(s.swatches(5).join(' ')); });\nbutton('Reset', () => { s.background = ''; });",
  },
);
