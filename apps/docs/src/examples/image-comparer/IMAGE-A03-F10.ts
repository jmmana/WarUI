import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F10',
  'Direction and swap',
  'Swap which image comes first, and mirror keys in right-to-left.',
  {
    attributes: [['tools', 'swap']],
    setup: ({ s, button }) => {
      button('RTL', () => {
        s.dir = 'rtl';
      });
      button('LTR', () => {
        s.dir = 'ltr';
      });
    },
    code: "button('RTL', () => { s.dir = 'rtl'; });\nbutton('LTR', () => { s.dir = 'ltr'; });",
  },
);
