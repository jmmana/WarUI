import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A09-F05',
  'Bidirectional text',
  'The label is isolated so mixed directions stay in order.',
  {
    attributes: [['label', 'ملف report 25% (new)']],
    setup: async ({ s, log, button }) => {
      button('Count isolates', async () => {
        await s.updateComplete;
        log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`);
      });
    },
    code: "button('Count isolates', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`); });",
  },
);
