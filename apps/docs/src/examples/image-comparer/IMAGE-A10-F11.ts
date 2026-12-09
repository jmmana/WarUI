import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F11',
  'Lazy loading and bundlers',
  'Only the module of this element needs to be imported, when it is needed.',
  {
    setup: async ({ log, button }) => {
      button('Import the module', async () => {
        await import('@warlockcode/warui/components/image-comparer/war-image-comparer');
        log(`defined: ${Boolean(customElements.get('war-image-comparer'))}`);
      });
    },
    code: "button('Import the module', async () => { await import('@warlockcode/warui/components/image-comparer/war-image-comparer'); log(`defined: ${Boolean(customElements.get('war-image-comparer'))}`); });",
  },
);
