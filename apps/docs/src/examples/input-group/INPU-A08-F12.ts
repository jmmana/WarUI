import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F12',
  'Token export and strict style policies',
  'The current tokens export as text; Lit applies window.litNonce to styles under a strict policy.',
  {
    attributes: [
      ['label', 'Export'],
      ['prefix', '@'],
    ],
    setup: ({ g, log, button }) => {
      button('exportTokens()', () => log(g.exportTokens()));
    },
    code: "button('exportTokens()', () => log(g.exportTokens()));",
  },
);
