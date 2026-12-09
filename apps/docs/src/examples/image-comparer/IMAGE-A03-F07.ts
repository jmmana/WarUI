import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F07',
  'Value display',
  'The position is written below the images.',
  {
    attributes: [['show-value', true]],
    setup: ({ s, button }) => {
      button('Move to 80', () => s.setPosition(80));
    },
    code: "button('Move to 80', () => s.setPosition(80));",
  },
);
