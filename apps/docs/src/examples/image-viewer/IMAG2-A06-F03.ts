import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F03',
  'Brightness, contrast and filters',
  'adjust applies brightness, contrast and filters on screen only.',
  {
    setup: ({ s, button }) => {
      button('brightness(1.3)', () => {
        s.adjust = 'brightness(1.3)';
      });
      button('contrast(1.5)', () => {
        s.adjust = 'contrast(1.5)';
      });
      button('grayscale(1)', () => {
        s.adjust = 'grayscale(1)';
      });
      button('sepia(1)', () => {
        s.adjust = 'sepia(1)';
      });
      button('none', () => {
        s.adjust = '';
      });
    },
    code: "button('brightness(1.3)', () => { s.adjust = 'brightness(1.3)'; });\nbutton('contrast(1.5)', () => { s.adjust = 'contrast(1.5)'; });\nbutton('grayscale(1)', () => { s.adjust = 'grayscale(1)'; });\nbutton('sepia(1)', () => { s.adjust = 'sepia(1)'; });\nbutton('none', () => { s.adjust = ''; });",
  },
);
