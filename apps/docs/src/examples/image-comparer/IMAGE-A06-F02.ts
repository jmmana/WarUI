import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F02',
  'Thumbnail strip',
  'A thumbnail strip jumps to any pair.',
  {
    attributes: [['thumbnails', true]],
    setup: ({ s }) => {
      const sun = s.beforeSrc;
      const moon = s.afterSrc;
      s.pairs = [
        { name: 'Version 1', before: sun, after: moon },
        { name: 'Version 2', before: moon, after: sun },
        { name: 'Version 3', before: sun, after: sun },
      ];
    },
    code: "const sun = s.beforeSrc;\nconst moon = s.afterSrc;\ns.pairs = [{ name: 'Version 1', before: sun, after: moon }, { name: 'Version 2', before: moon, after: sun }, { name: 'Version 3', before: sun, after: sun }];\n",
  },
);
