import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A08-F12',
  'Token export and strict style policies',
  'exportTokens() returns the theme as CSS text.',
  {
    setup: ({ s, log, button }) => {
      button('Export', () => log(s.exportTokens('.card').slice(0, 300)));
    },
    code: "button('Export', () => log(s.exportTokens('.card').slice(0, 300)));",
  },
);
