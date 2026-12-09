import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F04',
  'Memory and cleanup',
  'destroy() removes the element and its listeners.',
  {
    setup: async ({ d, log, button }) => {
      button('destroy()', async () => {
        await d.show();
        log(`listeners while open: ${d.diagnostics().listeners}`);
        d.destroy();
        log(
          `listeners after destroy: ${d.diagnostics().listeners}, connected: ${d.isConnected}`,
        );
      });
    },
    code: "button('destroy()', async () => {\n  await d.show();\n  log(`listeners while open: ${d.diagnostics().listeners}`);\n  d.destroy();\n  log(`listeners after destroy: ${d.diagnostics().listeners}, connected: ${d.isConnected}`);\n});",
  },
);
