import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A08-F11",
  "Lazy loading and bundlers",
  "Only the anchor module is imported when it is needed.",
  {
    setup: async ({ log, button }) => {
      button('Load the module', async () => {
        await import('@warlockcode/warui/components/anchor/war-anchor');
        log(`defined: ${!!customElements.get('war-anchor')}`);
      });
    },
    code: "button('Load the module', async () => {\n  await import('@warlockcode/warui/components/anchor/war-anchor');\n  log(`defined: ${!!customElements.get('war-anchor')}`);\n});",
  },
);
