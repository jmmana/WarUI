import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F07',
  'Embed and responsive wrappers',
  'The element fills whatever box you put it in.',
  {
    setup: ({ s, button }) => {
      for (const width of ['100%', '20rem'])
        button(width, () => {
          s.style.maxInlineSize = width;
        });
      for (const ratio of ['16/9', '1/1'])
        button(ratio, () => {
          s.ratio = ratio;
        });
    },
    code: "for (const width of ['100%', '20rem']) button(width, () => { s.style.maxInlineSize = width; });\nfor (const ratio of ['16/9', '1/1']) button(ratio, () => { s.ratio = ratio; });",
  },
);
