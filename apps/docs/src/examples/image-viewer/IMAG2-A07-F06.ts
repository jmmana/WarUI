import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F06',
  'Item-level semantics',
  'Each image has a name, position and state.',
  {
    attributes: [
      ['text-alternative', 'visible'],
      ['thumbnails', true],
    ],
    setup: async ({ s, log, button }) => {
      button('Read items', async () => {
        await s.updateComplete;
        log(s.asText().join('. '));
      });
    },
    code: "button('Read items', async () => { await s.updateComplete; log(s.asText().join('. ')); });",
  },
);
