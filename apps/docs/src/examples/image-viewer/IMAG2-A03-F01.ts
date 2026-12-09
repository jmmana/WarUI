import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F01',
  'Next and previous navigation',
  'Next and previous with buttons or arrows, optionally looping.',
  {
    setup: ({ s, log, button }) => {
      button('Toggle loop', () => {
        s.loop = !s.loop;
        log(`loop ${s.loop}`);
      });
    },
    code: "button('Toggle loop', () => { s.loop = !s.loop; log(`loop ${s.loop}`); });",
  },
);
