import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F01',
  'Rendering cost and frame budget',
  'diagnostics() measures renders and positioning time.',
  {
    setup: async ({ d, log, button }) => {
      button('Open and measure', async () => {
        await d.show();
        await d.reposition();
        log(d.diagnostics());
      });
    },
    code: "button('Open and measure', async () => { await d.show(); await d.reposition(); log(d.diagnostics()); });",
  },
);
