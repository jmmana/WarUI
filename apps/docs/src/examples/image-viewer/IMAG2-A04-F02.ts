import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F02',
  'Captions and descriptions',
  'Each image has a caption and a credit.',
  {
    setup: ({ s, log, button }) => {
      button('Next', () => {
        s.loop = true;
        s.next();
        log(s.current?.caption ?? '');
      });
    },
    code: "button('Next', () => { s.loop = true; s.next(); log(s.current?.caption ?? ''); });",
  },
);
