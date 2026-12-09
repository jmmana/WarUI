import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F01',
  'Plain JavaScript usage',
  'A standard element with properties, events and methods.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', () => log('war-change'));
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
    },
    code: "s.addEventListener('war-change', () => log('war-change'));\nbutton('Next image', () => { s.loop = true; s.next(); });",
  },
);
