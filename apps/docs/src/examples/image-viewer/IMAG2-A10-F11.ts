import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F11',
  'Lazy loading and bundlers',
  'Only the module of this element needs to be imported, when it is needed.',
  {
    setup: async ({ log, button }) => {
      button('Import the module', async () => {
        await import('@warlockcode/warui/components/image-viewer/war-image-viewer');
        log(`defined: ${Boolean(customElements.get('war-image-viewer'))}`);
      });
    },
    code: "button('Import the module', async () => { await import('@warlockcode/warui/components/image-viewer/war-image-viewer'); log(`defined: ${Boolean(customElements.get('war-image-viewer'))}`); });",
  },
);
