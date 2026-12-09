import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F12',
  'Token export and strict style policies',
  'exportTokens() returns the theme as CSS text.',
  {
    setup: ({ s, log, button }) => {
      button('Export', () => log(s.exportTokens('.card').slice(0, 300)));
    },
    code: "button('Export', () => log(s.exportTokens('.card').slice(0, 300)));",
  },
);
