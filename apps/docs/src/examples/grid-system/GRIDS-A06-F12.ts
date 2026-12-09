import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F12',
  'Token export and strict style policies',
  'Exports all tokens as plain text for design tools and works on pages with a strict content policy by avoiding inline styles, including inside shadow trees and isolated frames. Nonces are supported.',
  {
    attributes: [['nonce', 'demo-nonce']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('exportTokens()', () =>
        log(s.exportTokens(':root').slice(0, 200)),
      );
      button('Nonce', () => log('nonce attribute: ' + s.nonce));
    },
    code: "button('exportTokens()', () => log(s.exportTokens(':root').slice(0, 200)));\nbutton('Nonce', () => log('nonce attribute: ' + s.nonce));",
  },
);
