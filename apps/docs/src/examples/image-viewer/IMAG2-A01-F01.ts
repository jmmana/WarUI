import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F01',
  'Fit modes',
  'fit chooses how the image fills the stage.',
  {
    setup: ({ s, button }) => {
      button('contain', () => {
        s.fit = 'contain';
      });
      button('cover', () => {
        s.fit = 'cover';
      });
      button('fill', () => {
        s.fit = 'fill';
      });
      button('none', () => {
        s.fit = 'none';
      });
      button('scale-down', () => {
        s.fit = 'scale-down';
      });
    },
    code: "button('contain', () => { s.fit = 'contain'; });\nbutton('cover', () => { s.fit = 'cover'; });\nbutton('fill', () => { s.fit = 'fill'; });\nbutton('none', () => { s.fit = 'none'; });\nbutton('scale-down', () => { s.fit = 'scale-down'; });",
  },
);
