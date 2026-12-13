import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F12',
  'Token export and strict style policies',
  'Exports all tokens as plain text for design tools and works on pages with a strict content policy by avoiding inline styles, including inside shadow trees and isolated frames. Nonces are supported.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { nonce: 'abc123' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const css = s.exportTokens(':host');
        const inline = s.shadowRoot?.querySelectorAll('[style]').length;
        void css;
        void inline;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { nonce: 'abc123' });
await s.updateComplete;
const css = s.exportTokens(':host');
const inline = s.shadowRoot?.querySelectorAll('[style]').length;`,
  },
);
