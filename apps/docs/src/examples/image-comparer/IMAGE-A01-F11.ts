import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F11',
  'Toggle and flip mode',
  'Flip between the two images with a button or Space.',
  {
    attributes: [
      ['mode', 'toggle'],
      ['tools', 'toggle'],
    ],
    setup: ({ s, button }) => {
      button('Show other', () => {
        s.other = !s.other;
      });
    },
    code: "button('Show other', () => { s.other = !s.other; });",
  },
);
