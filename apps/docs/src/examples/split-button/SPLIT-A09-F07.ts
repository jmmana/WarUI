import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F07',
  'Strict Content Security Policy (CSP) compliance (zero inline styles/scripts)',
  'Constructable stylesheets need no inline style or script tags.',
  {
    setup: async ({ d, log, button }) => {
      button('Count tags', async () => {
        await d.show();
        log(
          `style tags: ${d.shadowRoot!.querySelectorAll('style').length}, script tags: ${d.shadowRoot!.querySelectorAll('script').length}, sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`,
        );
      });
    },
    code: "button('Count tags', async () => { await d.show(); log(`style tags: ${d.shadowRoot!.querySelectorAll('style').length}, script tags: ${d.shadowRoot!.querySelectorAll('script').length}, sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`); });",
  },
);
