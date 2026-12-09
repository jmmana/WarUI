import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F05',
  'Transitions between images',
  'Images change with a fade or a slide.',
  {
    attributes: [['transition', 'fade']],
    setup: ({ s, button }) => {
      button('fade', () => {
        s.transition = 'fade';
      });
      button('slide', () => {
        s.transition = 'slide';
      });
      button('none', () => {
        s.transition = '';
      });
      button('Next', () => {
        s.loop = true;
        s.next();
      });
    },
    code: "button('fade', () => { s.transition = 'fade'; });\nbutton('slide', () => { s.transition = 'slide'; });\nbutton('none', () => { s.transition = ''; });\nbutton('Next', () => { s.loop = true; s.next(); });",
  },
);
