import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F04',
  'Review and approval flow',
  'Approve or reject each pair.',
  {
    attributes: [
      ['review', true],
      ['tools', 'previous next'],
    ],
    setup: ({ s, log }) => {
      const sun = s.beforeSrc;
      const moon = s.afterSrc;
      s.pairs = [
        { name: 'Version 1', before: sun, after: moon },
        { name: 'Version 2', before: moon, after: sun },
        { name: 'Version 3', before: sun, after: sun },
      ];
      s.addEventListener('war-review', () =>
        log(s.pairs.map((p) => p.status ?? 'open').join()),
      );
    },
    code: "const sun = s.beforeSrc;\nconst moon = s.afterSrc;\ns.pairs = [{ name: 'Version 1', before: sun, after: moon }, { name: 'Version 2', before: moon, after: sun }, { name: 'Version 3', before: sun, after: sun }];\ns.addEventListener('war-review', () => log(s.pairs.map((p) => p.status ?? 'open').join()));",
  },
);
