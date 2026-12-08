import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  "SPLIT-A08-F07",
  "Tree-shakeable modular subpath exports (@warui/core/split-button)",
  "Only the split button module is imported.",
  {
    setup: async ({ log, button }) => {
      button('Load the module', async () => {
        await import('@warlockcode/warui/components/split-button/war-split-button');
        log(`defined: ${!!customElements.get('war-split-button')}`);
      });
    },
    code: "button('Load the module', async () => {\n  await import('@warlockcode/warui/components/split-button/war-split-button');\n  log(`defined: ${!!customElements.get('war-split-button')}`);\n});",
  },
);
