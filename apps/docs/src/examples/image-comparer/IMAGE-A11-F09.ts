import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F09',
  'Resize and container responsiveness',
  'The element follows the width of its container.',
  {
    setup: ({ s, button }) => {
      for (const width of ['100%', '20rem', '14rem'])
        button(width, () => {
          s.style.maxInlineSize = width;
        });
    },
    code: "for (const width of ['100%', '20rem', '14rem']) button(width, () => { s.style.maxInlineSize = width; });",
  },
);
