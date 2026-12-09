import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F07',
  'Deep links and history',
  'hash-key keeps the position in the address so a link opens the same image.',
  {
    attributes: [['hash-key', 'photo']],
    setup: ({ s, log, button }) => {
      button('Next', () => {
        s.next();
        log(location.hash);
      });
      button('Open link to image 3', () => {
        location.hash = 'photo=3';
      });
    },
    code: "button('Next', () => { s.next(); log(location.hash); });\nbutton('Open link to image 3', () => { location.hash = 'photo=3'; });",
  },
);
