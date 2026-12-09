import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F03',
  'Versions and timelines',
  'Compare any version with the one before it.',
  {
    setup: ({ s, log, button }) => {
      const sun = s.beforeSrc;
      const moon = s.afterSrc;
      s.pairs = [
        { name: 'Version 1', before: sun, after: moon },
        { name: 'Version 2', before: moon, after: sun },
        { name: 'Version 3', before: sun, after: sun },
      ];
      for (const [i, pair] of s.pairs.entries())
        button(pair.name!, () => {
          s.go(i);
          log(`${pair.name} against its predecessor`);
        });
    },
    code: "const sun = s.beforeSrc;\nconst moon = s.afterSrc;\ns.pairs = [{ name: 'Version 1', before: sun, after: moon }, { name: 'Version 2', before: moon, after: sun }, { name: 'Version 3', before: sun, after: sun }];\nfor (const [i, pair] of s.pairs.entries()) button(pair.name!, () => { s.go(i); log(`${pair.name} against its predecessor`); });",
  },
);
