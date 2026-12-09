import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F07',
  'Aspect ratio and reserved space',
  'ratio reserves the space before the image loads.',
  {
    attributes: [['ratio', '16/9']],
    setup: ({ s, button }) => {
      button('16/9', () => {
        s.ratio = '16/9';
      });
      button('1/1', () => {
        s.ratio = '1/1';
      });
      button('4/3', () => {
        s.ratio = '4/3';
      });
      button('none', () => {
        s.ratio = '';
      });
    },
    code: "button('16/9', () => { s.ratio = '16/9'; });\nbutton('1/1', () => { s.ratio = '1/1'; });\nbutton('4/3', () => { s.ratio = '4/3'; });\nbutton('none', () => { s.ratio = ''; });",
  },
);
