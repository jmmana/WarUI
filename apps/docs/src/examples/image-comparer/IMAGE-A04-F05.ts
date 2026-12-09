import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F05',
  'Pixel grid and rulers',
  'A grid with ten per cent divisions helps line things up.',
  {
    attributes: [['ruler', true]],
    setup: ({ s, button }) => {
      button('Toggle', () => {
        s.ruler = !s.ruler;
      });
    },
    code: "button('Toggle', () => { s.ruler = !s.ruler; });",
  },
);
