import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F01',
  'Deterministic lifecycle cleanup & popup/listener disposal (disconnectedCallback)',
  'destroy() closes the menu and removes listeners.',
  {
    setup: async ({ d, log, button }) => {
      button('destroy()', async () => {
        await d.show();
        log(`listeners open: ${d.diagnostics().listeners}`);
        d.destroy();
        log(`after: ${d.diagnostics().listeners}, connected: ${d.isConnected}`);
      });
    },
    code: "button('destroy()', async () => { await d.show(); log(`listeners open: ${d.diagnostics().listeners}`); d.destroy(); log(`after: ${d.diagnostics().listeners}, connected: ${d.isConnected}`); });",
  },
);
